/** Six-step progressive bilingual onboarding flow with Marathi matrimonial roots, Prompt Coach, and verification. */
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import {
  DietType,
  FamilyValuesType,
  ManagedBy,
  ManglikStatus,
  MarriageTimeline,
  PhotoItem,
  PrivacyMode,
  Profile,
  PromptItem,
} from '../types';
import { getInitialUser, getPromptBank } from '../data/mockData';
import { useLocale } from '../i18n/LocaleContext';
import { LanguageToggle } from './LanguageToggle';

interface OnboardingFlowProps {
  initialIdentifier: string;
  onComplete: (profile: Profile) => void;
  onCancelToLogin: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialIdentifier,
  onComplete,
  onCancelToLogin,
}) => {
  const { locale, t } = useLocale();
  const seedUser = getInitialUser(locale).profile;
  const promptBank = getPromptBank(locale);

  const [step, setStep] = useState(0);

  const [managedBy, setManagedBy] = useState<ManagedBy>('Self');
  const [timeline, setTimeline] = useState<MarriageTimeline>('Within 1 year');
  const [name, setName] = useState(seedUser.name);
  const [age, setAge] = useState(seedUser.age);
  const [gender, setGender] = useState<'Man' | 'Woman' | 'Non-binary'>(seedUser.gender);
  const [height, setHeight] = useState(seedUser.height);
  const [city, setCity] = useState(seedUser.city);
  const [hometown, setHometown] = useState(seedUser.hometown);
  const [nativePlace, setNativePlace] = useState(seedUser.nativePlace ?? '');
  const [mamakul, setMamakul] = useState(seedUser.mamakul ?? '');
  const [faith, setFaith] = useState(seedUser.faith);
  const [community, setCommunity] = useState(seedUser.community);
  const [subCommunity, setSubCommunity] = useState(seedUser.subCommunity ?? '');
  const [gotra, setGotra] = useState(seedUser.gotra ?? '');
  const [rashi, setRashi] = useState(seedUser.rashi ?? '');
  const [nakshatra, setNakshatra] = useState(seedUser.nakshatra ?? '');
  const [manglik, setManglik] = useState<ManglikStatus>(seedUser.manglik ?? 'No');
  const [motherTongue, setMotherTongue] = useState(seedUser.motherTongue);
  const [education, setEducation] = useState(seedUser.education);
  const [profession, setProfession] = useState(seedUser.profession);
  const [company, setCompany] = useState(seedUser.company);
  const [annualIncomeRange, setAnnualIncomeRange] = useState(seedUser.annualIncomeRange ?? '');

  const [diet, setDiet] = useState<DietType>('Vegetarian');
  const [habits, setHabits] = useState(seedUser.habits);
  const [relocation, setRelocation] = useState<'Open to relocate' | 'Prefer same city' | 'Flexible globally'>(
    'Open to relocate'
  );
  const [fatherOccupation, setFatherOccupation] = useState(
    seedUser.familyBackground?.fatherOccupation ?? ''
  );
  const [motherOccupation, setMotherOccupation] = useState(
    seedUser.familyBackground?.motherOccupation ?? ''
  );
  const [siblings, setSiblings] = useState(seedUser.familyBackground?.siblings ?? '');
  const [familyValues, setFamilyValues] = useState<FamilyValuesType>(
    seedUser.familyBackground?.familyValues ?? 'Moderate'
  );
  const [matchNote, setMatchNote] = useState(seedUser.matchNote ?? '');

  const [prompts, setPrompts] = useState<PromptItem[]>(seedUser.prompts);

  const [verifiedId, setVerifiedId] = useState(true);
  const [verifiedWork, setVerifiedWork] = useState(true);
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('Open to Verified');
  const [photos, setPhotos] = useState<PhotoItem[]>(seedUser.photos);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = Math.max(0, 4 - photos.length);
    files.slice(0, remainingSlots).forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const newPhoto: PhotoItem = {
          id: `upload-${Date.now()}-${idx}`,
          url: reader.result,
          caption: '',
        };
        setPhotos((prev) => (prev.length < 4 ? [...prev, newPhoto] : prev));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handlePhotoCaptionChange = (photoId: string, caption: string) => {
    setPhotos((prev) => prev.map((p) => (p.id === photoId ? { ...p, caption } : p)));
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const getPromptFeedback = (answer: string) => {
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    if (words < 8) {
      return { tone: 'nudge', text: t.onboarding.feedbackNudge };
    }
    return { tone: 'good', text: t.onboarding.feedbackGood };
  };

  const buildProfile = (): Profile => ({
    ...seedUser,
    name: name.trim() || t.onboarding.defaultNameFallback,
    age,
    gender,
    height,
    city,
    hometown,
    nativePlace: nativePlace.trim() || undefined,
    mamakul: mamakul.trim() || undefined,
    relocation,
    managedBy,
    timeline,
    faith,
    community,
    subCommunity: subCommunity.trim() || undefined,
    gotra: gotra.trim() || undefined,
    rashi: rashi.trim() || undefined,
    nakshatra: nakshatra.trim() || undefined,
    manglik,
    motherTongue,
    education,
    profession,
    company,
    annualIncomeRange: annualIncomeRange.trim() || undefined,
    diet,
    habits,
    verifiedId,
    verifiedWork,
    privacyMode,
    familyBackground: {
      fatherOccupation: fatherOccupation.trim() || undefined,
      motherOccupation: motherOccupation.trim() || undefined,
      siblings: siblings.trim() || undefined,
      familyValues,
    },
    matchNote: matchNote.trim() || undefined,
    photos: photos.length > 0 ? photos : seedUser.photos,
    prompts,
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={onCancelToLogin}
            className="text-xs font-semibold text-[#6B615A] hover:text-[#1F1A17] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> {t.onboarding.backToSignIn}
          </button>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#6B615A] hidden sm:inline">
              {t.onboarding.signedInAs}{' '}
              <strong className="text-[#1F1A17]">{initialIdentifier}</strong>
            </span>
            <LanguageToggle variant="light" />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#EAE2D6] p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
              {t.onboarding.stepLabel} {step + 1} {t.onboarding.ofLabel} {t.onboarding.steps.length} •{' '}
              {t.onboarding.steps[step]}
            </span>
            <span className="text-xs text-[#6B615A]">
              {Math.round(((step + 1) / t.onboarding.steps.length) * 100)}% {t.onboarding.completeLabel}
            </span>
          </div>
          <div className="w-full h-2 bg-[#F4EFE6] rounded-full overflow-hidden mb-8">
            <div
              className="h-full bg-[#8B2635] transition-all duration-300 rounded-full"
              style={{ width: `${((step + 1) / t.onboarding.steps.length) * 100}%` }}
            />
          </div>

          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">{t.onboarding.step0Title}</h2>
                <p className="text-sm text-[#6B615A]">{t.onboarding.step0Desc}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {(['Self', 'Parent / Guardian', 'Sibling', 'Close Friend'] as ManagedBy[]).map(
                  (opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setManagedBy(opt)}
                      className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                        managedBy === opt
                          ? 'border-[#8B2635] bg-[#8B2635]/5 ring-1 ring-[#8B2635]'
                          : 'border-[#DFD6C7] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="font-semibold text-sm text-[#1F1A17]">
                        {t.enums.managedBy[opt]}
                      </div>
                      <div className="text-xs text-[#6B615A] mt-0.5">
                        {opt === 'Self' ? t.enums.managedByDesc.self : t.enums.managedByDesc.family}
                      </div>
                    </button>
                  )
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
                  {t.onboarding.marriageTimelineLabel}
                </label>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      'Within 6 months',
                      'Within 1 year',
                      '1–2 years',
                      'Getting to know first',
                    ] as MarriageTimeline[]
                  ).map((tl) => (
                    <button
                      key={tl}
                      type="button"
                      onClick={() => setTimeline(tl)}
                      className={`py-3 px-4 rounded-xl border text-sm font-medium transition cursor-pointer ${
                        timeline === tl
                          ? 'border-[#8B2635] bg-[#8B2635] text-white'
                          : 'border-[#DFD6C7] text-[#1F1A17] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {t.enums.timeline[tl]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">{t.onboarding.step1Title}</h2>
                <p className="text-sm text-[#6B615A]">{t.onboarding.step1Desc}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.fullName}
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.age}
                    </label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.height}
                    </label>
                    <input
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.identity}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Man' | 'Woman' | 'Non-binary')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
                  >
                    <option value="Man">{t.enums.gender.Man}</option>
                    <option value="Woman">{t.enums.gender.Woman}</option>
                    <option value="Non-binary">{t.enums.gender['Non-binary']}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.currentCity}
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.nativePlace}
                  </label>
                  <input
                    value={nativePlace}
                    onChange={(e) => {
                      setNativePlace(e.target.value);
                      setHometown(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.mamakul}
                  </label>
                  <input
                    value={mamakul}
                    onChange={(e) => setMamakul(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.faith} &amp; {t.onboarding.community}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={faith}
                      onChange={(e) => setFaith(e.target.value)}
                      placeholder={t.onboarding.faith}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                    <input
                      value={community}
                      onChange={(e) => setCommunity(e.target.value)}
                      placeholder={t.onboarding.community}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.subCommunity}
                  </label>
                  <input
                    value={subCommunity}
                    onChange={(e) => setSubCommunity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.motherTongue}
                  </label>
                  <input
                    value={motherTongue}
                    onChange={(e) => setMotherTongue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.education}
                  </label>
                  <input
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.profession}
                  </label>
                  <input
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.organization}
                  </label>
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.annualIncome}
                  </label>
                  <input
                    value={annualIncomeRange}
                    onChange={(e) => setAnnualIncomeRange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.manglikLabel}
                  </label>
                  <select
                    value={manglik}
                    onChange={(e) => setManglik(e.target.value as ManglikStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
                  >
                    {(['No', 'Anshik', 'Yes', 'Do not believe'] as ManglikStatus[]).map((m) => (
                      <option key={m} value={m}>
                        {t.enums.manglik[m]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.gotra}
                    </label>
                    <input
                      value={gotra}
                      onChange={(e) => setGotra(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.profile.rashiLabel}
                    </label>
                    <input
                      value={rashi}
                      onChange={(e) => setRashi(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.profile.nakshatraLabel}
                    </label>
                    <input
                      value={nakshatra}
                      onChange={(e) => setNakshatra(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">{t.onboarding.step2Title}</h2>
                <p className="text-sm text-[#6B615A]">{t.onboarding.step2Desc}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
                  {t.onboarding.dietLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan', 'Jain'] as DietType[]).map(
                    (d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDiet(d)}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition cursor-pointer ${
                          diet === d
                            ? 'bg-[#8B2635] text-white border-[#8B2635]'
                            : 'border-[#DFD6C7] text-[#1F1A17] hover:bg-[#FAF7F2]'
                        }`}
                      >
                        {t.enums.diet[d]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.habitsLabel}
                  </label>
                  <input
                    value={habits}
                    onChange={(e) => setHabits(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                    {t.onboarding.relocationLabel}
                  </label>
                  <select
                    value={relocation}
                    onChange={(e) =>
                      setRelocation(
                        e.target.value as 'Open to relocate' | 'Prefer same city' | 'Flexible globally'
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
                  >
                    <option value="Open to relocate">{t.enums.relocation['Open to relocate']}</option>
                    <option value="Prefer same city">{t.enums.relocation['Prefer same city']}</option>
                    <option value="Flexible globally">{t.enums.relocation['Flexible globally']}</option>
                  </select>
                </div>
              </div>

              {/* Optional Family Background */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2]/80 border border-[#EAE2D6] space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#6B615A]">
                  {t.onboarding.familyBgTitle}
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.fatherOcc}
                    </label>
                    <input
                      value={fatherOccupation}
                      onChange={(e) => setFatherOccupation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.motherOcc}
                    </label>
                    <input
                      value={motherOccupation}
                      onChange={(e) => setMotherOccupation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.siblingsLabel}
                    </label>
                    <input
                      value={siblings}
                      onChange={(e) => setSiblings(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                      {t.onboarding.familyValuesLabel}
                    </label>
                    <select
                      value={familyValues}
                      onChange={(e) => setFamilyValues(e.target.value as FamilyValuesType)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                    >
                      {(['Traditional', 'Moderate', 'Progressive'] as FamilyValuesType[]).map((fv) => (
                        <option key={fv} value={fv}>
                          {t.enums.familyValues[fv]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> {t.onboarding.matchNoteTitle}
                </div>
                <p className="text-xs text-[#6B615A] mb-2.5">{t.onboarding.matchNoteDesc}</p>
                <textarea
                  rows={3}
                  value={matchNote}
                  onChange={(e) => setMatchNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">{t.onboarding.step3Title}</h2>
                <p className="text-sm text-[#6B615A]">{t.onboarding.step3Desc}</p>
              </div>

              {prompts.map((p, idx) => {
                const feedback = getPromptFeedback(p.answer);
                return (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl border border-[#DFD6C7] bg-[#FAF7F2]/60 space-y-2.5"
                  >
                    <select
                      value={p.question}
                      onChange={(e) => {
                        const found = promptBank.find((b) => b.question === e.target.value);
                        setPrompts((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  question: e.target.value,
                                  category: found?.category ?? item.category,
                                }
                              : item
                          )
                        );
                      }}
                      className="w-full text-xs font-semibold text-[#8B2635] bg-white border border-[#DFD6C7] rounded-lg px-3 py-2"
                    >
                      {promptBank.map((b) => (
                        <option key={b.question} value={b.question}>
                          [{t.enums.promptCategory[b.category]}] {b.question}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      value={p.answer}
                      onChange={(e) =>
                        setPrompts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                        )
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                    />
                    <div
                      className={`text-xs flex items-center gap-1.5 ${
                        feedback.tone === 'good' ? 'text-[#2E6F40]' : 'text-[#9A5B13]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      {feedback.text}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">{t.onboarding.step4Title}</h2>
                <p className="text-sm text-[#6B615A]">{t.onboarding.step4Desc}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVerifiedId(!verifiedId)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    verifiedId ? 'border-[#2E6F40] bg-[#2E6F40]/5' : 'border-[#DFD6C7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#2E6F40]" /> {t.onboarding.govtIdTitle}
                    </span>
                    <span className="text-xs font-semibold text-[#2E6F40]">
                      {verifiedId ? t.onboarding.verifiedLabel : t.onboarding.enableLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B615A]">{t.onboarding.govtIdDesc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => setVerifiedWork(!verifiedWork)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    verifiedWork ? 'border-[#2E6F40] bg-[#2E6F40]/5' : 'border-[#DFD6C7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#2E6F40]" /> {t.onboarding.workBadgeTitle}
                    </span>
                    <span className="text-xs font-semibold text-[#2E6F40]">
                      {verifiedWork ? t.onboarding.verifiedLabel : t.onboarding.enableLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B615A]">{t.onboarding.workBadgeDesc}</p>
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A]">
                      {t.onboarding.photosLabel}
                    </label>
                    <p className="text-xs text-[#6B615A] mt-0.5">{t.onboarding.photosHint}</p>
                  </div>
                  {photos.length < 4 && (
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8B2635] text-white text-xs font-semibold hover:bg-[#701D2A] transition cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {t.onboarding.uploadPhotosBtn}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {photos.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-3 mb-5">
                    {photos.map((photo, index) => (
                      <div
                        key={photo.id}
                        className="rounded-2xl border border-[#DFD6C7] bg-[#FAF7F2] p-2.5 space-y-2"
                      >
                        <div className="relative h-40 rounded-xl overflow-hidden bg-[#EAE2D6]">
                          <img
                            src={photo.url}
                            alt={photo.caption || name}
                            className="w-full h-full object-cover"
                          />
                          {index === 0 && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#1F1A17]/80 text-white text-[10px] font-semibold">
                              {t.onboarding.primaryPhotoBadge}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(photo.id)}
                            title={t.onboarding.removePhoto}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-[#8B2635] hover:bg-white transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) => handlePhotoCaptionChange(photo.id, e.target.value)}
                          placeholder={t.onboarding.photoCaptionPlaceholder}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#DFD6C7] bg-white text-xs focus:outline-none focus:border-[#8B2635]"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 p-6 mb-5 rounded-2xl border-2 border-dashed border-[#DFD6C7] bg-[#FAF7F2] hover:border-[#8B2635] transition cursor-pointer">
                    <Camera className="w-6 h-6 text-[#8B2635]" />
                    <span className="text-xs font-semibold text-[#1F1A17]">
                      {t.onboarding.uploadPhotosBtn}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
                  {t.onboarding.photoPrivacyLabel}
                </label>
                <div className="space-y-2.5">
                  {(
                    [
                      'Open to Verified',
                      'Blurred Until Interest',
                      'Discreet (No Public Search)',
                    ] as PrivacyMode[]
                  ).map((modeOpt) => (
                    <button
                      key={modeOpt}
                      type="button"
                      onClick={() => setPrivacyMode(modeOpt)}
                      className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition cursor-pointer ${
                        privacyMode === modeOpt
                          ? 'border-[#8B2635] bg-[#8B2635]/5'
                          : 'border-[#DFD6C7] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <Lock className="w-4 h-4 text-[#8B2635] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#1F1A17]">
                          {t.enums.privacyMode[modeOpt]}
                        </div>
                        <div className="text-xs text-[#6B615A]">{t.enums.privacyModeDesc[modeOpt]}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#8B2635] text-xs font-semibold uppercase tracking-wider">
                <Eye className="w-4 h-4" /> {t.onboarding.step5Kicker}
              </div>
              <h2 className="font-display text-3xl font-semibold">{t.onboarding.step5Title}</h2>

              <div className="rounded-2xl border border-[#DFD6C7] bg-[#FAF7F2] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {photos[0]?.url && (
                      <img
                        src={photos[0].url}
                        alt={name}
                        className="w-14 h-14 rounded-2xl object-cover border border-[#DFD6C7] shrink-0"
                      />
                    )}
                    <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl font-semibold">
                        {name}, {age}
                      </h3>
                      {verifiedId && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#2E6F40]/10 text-[#2E6F40]">
                          <CheckCircle2 className="w-3 h-3" /> {t.onboarding.idVerifiedBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#6B615A]">
                      {profession} • {company} • {city} ({t.onboarding.familyPrefix}{' '}
                      {nativePlace || hometown})
                    </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium px-3 py-1 rounded-full bg-white border border-[#DFD6C7]">
                    {t.onboarding.managedByPrefix} {t.enums.managedBy[managedBy]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-[#4A413B]">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">{height}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">
                    {faith} • {subCommunity || community}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">
                    {t.enums.diet[diet]}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">
                    {t.enums.timeline[timeline]}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">
                    {t.onboarding.privacyPrefix} {t.enums.privacyMode[privacyMode]}
                  </span>
                </div>

                {matchNote && (
                  <div className="p-3.5 rounded-xl bg-white border border-[#EAE2D6] text-xs text-[#4A413B]">
                    <strong className="text-[#8B2635]">{t.onboarding.matchNotePrefix}</strong>{' '}
                    {matchNote}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {prompts.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl bg-white border border-[#EAE2D6]">
                      <div className="text-[11px] font-semibold text-[#8B2635] uppercase mb-1">
                        {p.question}
                      </div>
                      <div className="text-sm text-[#1F1A17]">{p.answer}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-[#EAE2D6] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B615A] hover:text-[#1F1A17] disabled:opacity-40 cursor-pointer"
            >
              {t.onboarding.previous}
            </button>

            {step < t.onboarding.steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-6 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                {t.onboarding.continueBtn} <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onComplete(buildProfile())}
                className="px-6 py-2.5 rounded-xl bg-[#2E6F40] hover:bg-[#235732] text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                {t.onboarding.publishBtn} <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
