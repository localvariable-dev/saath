/** Bilingual user profile editor, Marathi cultural roots, Family Biodata Card preview, and preferences. */
import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, ChevronDown, Copy, FileText, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { DietType, FamilyValuesType, ManglikStatus, PrivacyMode, UserAccount } from '../types';
import { getDefaultLookingFor } from '../utils/matching';
import {
  getNotificationPermissionStatus,
  NotificationPermissionState,
  requestNotificationPermission,
} from '../utils/notifications';
import { useLocale } from '../i18n/LocaleContext';
import { FamilyBiodataModal } from './FamilyBiodataModal';
import { ThemedSelect } from './ThemedSelect';

interface ProfileViewProps {
  account: UserAccount;
  onUpdateAccount: (updated: UserAccount) => void;
  onOpenMembership?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  account,
  onUpdateAccount,
  onOpenMembership,
}) => {
  const { t } = useLocale();
  const isPaid = account.membership !== 'Free';
  const [savedToast, setSavedToast] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [showBiodataModal, setShowBiodataModal] = useState(false);
  const [culturalOpen, setCulturalOpen] = useState(false);
  const [notifStatus, setNotifStatus] = useState<NotificationPermissionState>('prompt');

  useEffect(() => {
    void getNotificationPermissionStatus().then(setNotifStatus);
  }, []);

  const handleEnableNotifications = async () => {
    const next = await requestNotificationPermission();
    setNotifStatus(next);
  };

  const [matchNote, setMatchNote] = useState(account.profile.matchNote ?? '');
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>(account.profile.privacyMode);
  const [subCommunity, setSubCommunity] = useState(account.profile.subCommunity ?? '');
  const [nativePlace, setNativePlace] = useState(account.profile.nativePlace ?? '');
  const [mamakul, setMamakul] = useState(account.profile.mamakul ?? '');
  const [gotra, setGotra] = useState(account.profile.gotra ?? '');
  const [rashi, setRashi] = useState(account.profile.rashi ?? '');
  const [nakshatra, setNakshatra] = useState(account.profile.nakshatra ?? '');
  const [manglik, setManglik] = useState<ManglikStatus>(account.profile.manglik ?? 'No');
  const [annualIncomeRange, setAnnualIncomeRange] = useState(
    account.profile.annualIncomeRange ?? ''
  );
  const [fatherOcc, setFatherOcc] = useState(
    account.profile.familyBackground?.fatherOccupation ?? ''
  );
  const [motherOcc, setMotherOcc] = useState(
    account.profile.familyBackground?.motherOccupation ?? ''
  );
  const [siblings, setSiblings] = useState(account.profile.familyBackground?.siblings ?? '');
  const [familyValues, setFamilyValues] = useState<FamilyValuesType>(
    account.profile.familyBackground?.familyValues ?? 'Moderate'
  );

  const [verifiedOnly, setVerifiedOnly] = useState(account.preferences.verifiedOnly);
  const [lookingFor, setLookingFor] = useState<'Woman' | 'Man' | 'Any'>(
    account.preferences.lookingFor ?? getDefaultLookingFor(account.profile.gender)
  );
  const [citiesInput, setCitiesInput] = useState(account.preferences.cities.join(', '));
  const [preferredDiets, setPreferredDiets] = useState<DietType[]>(account.preferences.diets);
  const [preferredTimeline, setPreferredTimeline] = useState(account.preferences.timeline || 'Any');
  const [ageMin, setAgeMin] = useState(account.preferences.ageRange[0]);
  const [ageMax, setAgeMax] = useState(account.preferences.ageRange[1]);
  const [manglikPref, setManglikPref] = useState<'Any' | 'No' | 'Anshik' | 'Yes'>(
    account.preferences.manglikPreference ?? 'Any'
  );

  const completenessChecks = [
    account.profile.photos.length >= 2,
    Boolean(matchNote.trim()),
    Boolean(nativePlace.trim() || subCommunity.trim()),
    Boolean(gotra.trim() || rashi.trim()),
    Boolean(fatherOcc.trim() || motherOcc.trim()),
    Boolean(account.profile.familyTake?.quote),
    account.profile.prompts.length >= 2,
  ];
  const completenessPct = Math.round(
    (completenessChecks.filter(Boolean).length / completenessChecks.length) * 100
  );

  useEffect(() => {
    setMatchNote(account.profile.matchNote ?? '');
    setSubCommunity(account.profile.subCommunity ?? '');
    setNativePlace(account.profile.nativePlace ?? '');
    setMamakul(account.profile.mamakul ?? '');
    setGotra(account.profile.gotra ?? '');
    setRashi(account.profile.rashi ?? '');
    setNakshatra(account.profile.nakshatra ?? '');
    setAnnualIncomeRange(account.profile.annualIncomeRange ?? '');
    setFatherOcc(account.profile.familyBackground?.fatherOccupation ?? '');
    setMotherOcc(account.profile.familyBackground?.motherOccupation ?? '');
    setSiblings(account.profile.familyBackground?.siblings ?? '');
  }, [account.profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAccount({
      ...account,
      profile: {
        ...account.profile,
        matchNote: matchNote.trim() || undefined,
        privacyMode,
        subCommunity: subCommunity.trim() || undefined,
        nativePlace: nativePlace.trim() || undefined,
        mamakul: mamakul.trim() || undefined,
        gotra: gotra.trim() || undefined,
        rashi: rashi.trim() || undefined,
        nakshatra: nakshatra.trim() || undefined,
        manglik,
        annualIncomeRange: annualIncomeRange.trim() || undefined,
        familyBackground: {
          fatherOccupation: fatherOcc.trim() || undefined,
          motherOccupation: motherOcc.trim() || undefined,
          siblings: siblings.trim() || undefined,
          familyValues,
        },
      },
      preferences: {
        ...account.preferences,
        lookingFor,
        cities: citiesInput
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        diets: preferredDiets,
        timeline: preferredTimeline,
        verifiedOnly,
        ageRange: [ageMin, ageMax],
        manglikPreference: manglikPref,
      },
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">{t.profile.title}</h1>
          <p className="text-sm text-[#6B615A]">{t.profile.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBiodataModal(true)}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#DFD6C7] hover:bg-[#F4EFE6] text-xs font-semibold text-[#1F1A17] flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#8B2635]" /> {t.profile.previewBiodataBtn}
          </button>
          <span className="px-3.5 py-1.5 rounded-full bg-[#2E6F40]/10 text-[#2E6F40] text-xs font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> {t.profile.verifiedBadge}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#EAE2D6] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <img
            src={account.profile.photos[0]?.url}
            alt={account.profile.name}
            className={`w-20 h-20 rounded-2xl object-cover shrink-0 ${
              privacyMode !== 'Open to Verified' ? 'blur-xs' : ''
            }`}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#1F1A17] truncate">
                {account.profile.name}, {account.profile.age}
              </h2>
              <CheckCircle2 className="w-4 h-4 text-[#2E6F40] shrink-0" />
            </div>
            <p className="text-sm text-[#6B615A] mt-0.5">
              {account.profile.profession} • {account.profile.city}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-[11px] font-medium text-[#6B615A]">
                {t.profile.managedBy} {t.enums.managedBy[account.profile.managedBy]}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-[11px] font-medium text-[#8B2635]">
                {t.profile.timeline} {t.enums.timeline[account.profile.timeline]}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#EAE2D6] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex-1 max-w-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#6B615A] mb-1">
              <span>{t.profile.completenessTitle}</span>
              <span className="text-[#8B2635]">{completenessPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#F4EFE6] overflow-hidden">
              <div
                className="h-full bg-[#2E6F40] rounded-full transition-all"
                style={{ width: `${completenessPct}%` }}
              />
            </div>
          </div>
          <p className="text-[11px] text-[#6B615A]">{t.profile.completenessTip}</p>
        </div>
      </div>

      <div className="bg-[#F4EFE6] rounded-3xl border border-[#E4D9C8] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 text-[#8B2635] mt-0.5 shrink-0" />
          <div>
            <h3 className="font-semibold text-sm text-[#1F1A17]">{t.profile.familyTakeTitle}</h3>
            <p className="text-xs text-[#4A413B] mt-0.5">
              {t.profile.currentQuoteFrom} {account.profile.familyTake?.authorName} (
              {account.profile.familyTake?.relation}): “{account.profile.familyTake?.quote}”
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!isPaid) {
              onOpenMembership?.();
              return;
            }
            setCopiedInvite(true);
            setTimeout(() => setCopiedInvite(false), 2000);
          }}
          className="shrink-0 px-4 py-2 rounded-xl bg-white border border-[#DFD6C7] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          {isPaid ? <Copy className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-[#8B2635]" />}
          {isPaid
            ? copiedInvite
              ? t.profile.inviteCopied
              : t.profile.inviteBtn
            : t.profile.coManagerLockedBtn}
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-[#EAE2D6] p-6 space-y-6"
      >
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" /> {t.profile.matchNoteLabel}
          </label>
          <textarea
            rows={3}
            value={matchNote}
            onChange={(e) => setMatchNote(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
            <Lock className="w-3.5 h-3.5" /> {t.profile.privacyLabel}
          </label>
          <ThemedSelect
            value={privacyMode}
            onChange={(val) => setPrivacyMode(val as PrivacyMode)}
            label={t.profile.privacyLabel}
            options={[
              { value: 'Open to Verified', label: t.enums.privacyMode['Open to Verified'] },
              {
                value: 'Blurred Until Interest',
                label: t.enums.privacyMode['Blurred Until Interest'],
              },
              {
                value: 'Discreet (No Public Search)',
                label: t.enums.privacyMode['Discreet (No Public Search)'],
              },
            ]}
          />
        </div>

        {/* Family & Background */}
        <div className="pt-5 border-t border-[#EAE2D6] space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B615A]">
            {t.profile.familyBackgroundSection}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.nativePlaceLabel}
              </label>
              <input
                value={nativePlace}
                onChange={(e) => setNativePlace(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.incomeLabel}
              </label>
              <input
                value={annualIncomeRange}
                onChange={(e) => setAnnualIncomeRange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.familyValuesLabel}
              </label>
              <ThemedSelect
                value={familyValues}
                onChange={(val) => setFamilyValues(val as FamilyValuesType)}
                label={t.profile.familyValuesLabel}
                options={(['Traditional', 'Moderate', 'Progressive'] as FamilyValuesType[]).map(
                  (fv) => ({ value: fv, label: t.enums.familyValues[fv] })
                )}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.fatherOccLabel}
              </label>
              <input
                value={fatherOcc}
                onChange={(e) => setFatherOcc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.motherOccLabel}
              </label>
              <input
                value={motherOcc}
                onChange={(e) => setMotherOcc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.siblingsLabel}
              </label>
              <input
                value={siblings}
                onChange={(e) => setSiblings(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Collapsible Cultural & Horoscope Details (collapsed by default) */}
        <div className="pt-5 border-t border-[#EAE2D6]">
          <button
            type="button"
            aria-expanded={culturalOpen}
            onClick={() => setCulturalOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 text-left py-1 cursor-pointer group"
          >
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B615A] group-hover:text-[#8B2635] transition-colors">
                {t.profile.culturalHoroscopeSection}
              </h3>
              {!culturalOpen && (
                <p className="text-xs text-[#6B615A]/80 mt-0.5">
                  {t.profile.culturalHoroscopeHint}
                </p>
              )}
            </div>
            <span className="p-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-[#6B615A] group-hover:text-[#8B2635] shrink-0">
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  culturalOpen ? 'rotate-180 text-[#8B2635]' : ''
                }`}
              />
            </span>
          </button>

          {culturalOpen && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                  {t.profile.subCommunityLabel}
                </label>
                <input
                  value={subCommunity}
                  onChange={(e) => setSubCommunity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                  {t.profile.mamakulLabel}
                </label>
                <input
                  value={mamakul}
                  onChange={(e) => setMamakul(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                  {t.profile.gotraLabel}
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
              <div>
                <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                  {t.profile.manglikLabel}
                </label>
                <ThemedSelect
                  value={manglik}
                  onChange={(val) => setManglik(val as ManglikStatus)}
                  label={t.profile.manglikLabel}
                  options={(['No', 'Anshik', 'Yes', 'Do not believe'] as ManglikStatus[]).map(
                    (m) => ({ value: m, label: t.enums.manglik[m] })
                  )}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                  {t.profile.preferredManglikLabel}
                </label>
                <ThemedSelect
                  value={manglikPref}
                  onChange={(val) =>
                    setManglikPref(val as 'Any' | 'No' | 'Anshik' | 'Yes')
                  }
                  label={t.profile.preferredManglikLabel}
                  options={[
                    { value: 'Any', label: t.profile.manglikAny },
                    { value: 'No', label: t.enums.manglik.No },
                    { value: 'Anshik', label: t.enums.manglik.Anshik },
                    { value: 'Yes', label: t.enums.manglik.Yes },
                  ]}
                />
              </div>
            </div>
          )}
        </div>

        {/* Partner Preferences */}
        <div className="pt-5 border-t border-[#EAE2D6] space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B615A]">
            {t.profile.partnerPrefsSection}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.lookingForLabel}
              </label>
              <ThemedSelect
                value={lookingFor}
                onChange={(val) => setLookingFor(val as 'Woman' | 'Man' | 'Any')}
                label={t.profile.lookingForLabel}
                options={[
                  { value: 'Woman', label: t.onboarding.lookingForOptions.Woman },
                  { value: 'Man', label: t.onboarding.lookingForOptions.Man },
                  { value: 'Any', label: t.onboarding.lookingForOptions.Any },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.preferredAgeRange}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={ageMin}
                  onChange={(e) => setAgeMin(Number(e.target.value))}
                  className="w-20 px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                />
                <span className="text-xs text-[#6B615A]">{t.profile.toWord}</span>
                <input
                  type="number"
                  value={ageMax}
                  onChange={(e) => setAgeMax(Number(e.target.value))}
                  className="w-20 px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.preferredCitiesLabel}
              </label>
              <input
                value={citiesInput}
                onChange={(e) => setCitiesInput(e.target.value)}
                placeholder={t.profile.preferredCitiesPlaceholder}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.profile.preferredTimelineLabel}
              </label>
              <ThemedSelect
                value={preferredTimeline}
                onChange={(val) => setPreferredTimeline(val)}
                label={t.profile.preferredTimelineLabel}
                options={[
                  { value: 'Any', label: t.profile.anyTimeline },
                  { value: 'Within 6 months', label: t.enums.timeline['Within 6 months'] },
                  { value: 'Within 1 year', label: t.enums.timeline['Within 1 year'] },
                  { value: '1–2 years', label: t.enums.timeline['1–2 years'] },
                ]}
              />
            </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer py-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#8B2635]"
              />
              {t.profile.verifiedOnlyLabel}
            </label>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-[#6B615A] mb-1.5">
              {t.profile.preferredDietsLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {(['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan', 'Jain'] as DietType[]).map(
                (d) => {
                  const active = preferredDiets.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setPreferredDiets((prev) =>
                          prev.includes(d) ? prev.filter((item) => item !== d) : [...prev, d]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition ${
                        active
                          ? 'bg-[#8B2635] text-white border-[#8B2635]'
                          : 'border-[#DFD6C7] text-[#1F1A17] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {t.enums.diet[d]}
                    </button>
                  );
                }
              )}
            </div>
          </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="pt-5 border-t border-[#EAE2D6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Bell className="w-4 h-4 text-[#8B2635] mt-0.5 shrink-0" />
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B615A]">
                {t.profile.notificationsSection}
              </h3>
              <p className="text-xs text-[#6B615A] mt-0.5">{t.profile.notificationsDesc}</p>
            </div>
          </div>
          {notifStatus === 'granted' ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2E6F40]/10 text-[#2E6F40] text-xs font-semibold shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> {t.profile.notificationsEnabled}
            </span>
          ) : notifStatus === 'denied' ? (
            <span className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-xs font-medium text-[#6B615A] shrink-0">
              {t.profile.notificationsDenied}
            </span>
          ) : notifStatus === 'unsupported' ? (
            <span className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-xs font-medium text-[#6B615A] shrink-0">
              {t.profile.notificationsUnsupported}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#DFD6C7] hover:border-[#8B2635] text-xs font-semibold text-[#8B2635] cursor-pointer shrink-0"
            >
              {t.profile.notificationsEnableBtn}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[#EAE2D6]">
          {savedToast ? (
            <span className="text-xs font-semibold text-[#2E6F40]">{t.profile.changesSaved}</span>
          ) : (
            <span className="text-xs text-[#6B615A]">{t.profile.changesImmediate}</span>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold cursor-pointer"
          >
            {t.profile.saveBtn}
          </button>
        </div>
      </form>

      {showBiodataModal && (
        <FamilyBiodataModal
          profile={{
            ...account.profile,
            privacyMode,
            subCommunity: subCommunity.trim() || undefined,
            nativePlace: nativePlace.trim() || undefined,
            mamakul: mamakul.trim() || undefined,
            gotra: gotra.trim() || undefined,
            rashi: rashi.trim() || undefined,
            nakshatra: nakshatra.trim() || undefined,
            manglik,
            annualIncomeRange: annualIncomeRange.trim() || undefined,
            familyBackground: {
              fatherOccupation: fatherOcc.trim() || undefined,
              motherOccupation: motherOcc.trim() || undefined,
              siblings: siblings.trim() || undefined,
              familyValues,
            },
          }}
          isMatchedContext={false}
          includeSaathFooter={account.membership === 'Free'}
          onClose={() => setShowBiodataModal(false)}
        />
      )}
    </div>
  );
};
