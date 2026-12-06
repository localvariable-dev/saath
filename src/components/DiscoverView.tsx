/** Bilingual curated daily discovery feed with Marathi cultural details, filters, shortlist, and Convo Starters modal. */
import React, { useEffect, useMemo, useState } from 'react';
import { ThemedSelect } from './ThemedSelect';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flag,
  GraduationCap,
  Heart,
  Lock,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { DietType, MembershipTierName, Profile } from '../types';
import { useLocale } from '../i18n/LocaleContext';
import { getSuggestedQuestions } from '../utils/matching';

function getTimeUntilMidnight(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  const diff = Math.max(0, tomorrow.getTime() - now.getTime());
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

interface DiscoverViewProps {
  profiles: Profile[];
  viewerProfile: Profile;
  membership: MembershipTierName;
  dailyRemaining: number;
  priorityRemaining: number;
  shortlistedIds: string[];
  onToggleShortlist: (profileId: string) => void;
  onSendInterest: (profile: Profile, anchoredTarget: string, note: string, isPriority: boolean) => void;
  onReportProfile: (profile: Profile, reason: string) => void;
  onPassProfile?: (profileId: string) => void;
  onUndoPassProfile?: (profileId: string) => void;
  onGoToShortlist?: () => void;
  onOpenMembership?: () => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  profiles,
  viewerProfile,
  membership,
  dailyRemaining,
  priorityRemaining,
  shortlistedIds,
  onToggleShortlist,
  onSendInterest,
  onReportProfile,
  onPassProfile,
  onUndoPassProfile,
  onGoToShortlist,
  onOpenMembership,
}) => {
  const { locale, t } = useLocale();
  const isPaid = membership !== 'Free';

  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showFullDetails, setShowFullDetails] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [resetCountdown, setResetCountdown] = useState(getTimeUntilMidnight);

  const [cityFilter, setCityFilter] = useState('All');
  const [subCommunityFilter, setSubCommunityFilter] = useState('All');
  const [dietFilter, setDietFilter] = useState<'All' | DietType>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [interestModal, setInterestModal] = useState<{
    profile: Profile;
    anchoredTarget: string;
  } | null>(null);
  const [noteText, setNoteText] = useState('');
  const [usePriority, setUsePriority] = useState(false);

  const [reportTarget, setReportTarget] = useState<Profile | null>(null);
  const [reportReason, setReportReason] = useState(t.discover.reportReasons[0]);

  useEffect(() => {
    setReportReason(t.discover.reportReasons[0]);
    setCityFilter('All');
    setSubCommunityFilter('All');
  }, [t]);

  const cityOptions = useMemo(
    () => Array.from(new Set(profiles.map((p) => p.city))),
    [profiles]
  );

  const subCommunityOptions = useMemo(
    () =>
      Array.from(
        new Set(profiles.map((p) => p.subCommunity || p.community).filter(Boolean))
      ),
    [profiles]
  );

  const visibleProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (passedIds.includes(p.id) || sentIds.includes(p.id)) return false;
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      if (
        subCommunityFilter !== 'All' &&
        (p.subCommunity || p.community) !== subCommunityFilter
      ) {
        return false;
      }
      if (dietFilter !== 'All' && p.diet !== dietFilter) return false;
      if (verifiedOnly && !(p.verifiedId && p.verifiedWork)) return false;
      return true;
    });
  }, [profiles, passedIds, sentIds, cityFilter, subCommunityFilter, dietFilter, verifiedOnly]);

  const activeProfile = visibleProfiles[0];

  useEffect(() => {
    setShowFullDetails(false);
    setPhotoIndex(0);
  }, [activeProfile?.id]);

  useEffect(() => {
    if (activeProfile && dailyRemaining > 0) return;
    const timer = setInterval(() => setResetCountdown(getTimeUntilMidnight()), 1000);
    return () => clearInterval(timer);
  }, [activeProfile, dailyRemaining]);

  const handlePass = (id: string) => {
    setPassedIds((prev) => [...prev, id]);
    onPassProfile?.(id);
  };

  const handleUndoPass = () => {
    const lastId = passedIds[passedIds.length - 1];
    setPassedIds((prev) => prev.slice(0, -1));
    if (lastId) onUndoPassProfile?.(lastId);
  };

  const openInterestModal = (profile: Profile, anchoredTarget: string) => {
    setInterestModal({ profile, anchoredTarget });
    setNoteText('');
    setUsePriority(false);
  };

  const submitInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interestModal) return;
    onSendInterest(
      interestModal.profile,
      interestModal.anchoredTarget,
      noteText.trim(),
      usePriority
    );
    setSentIds((prev) => [...prev, interestModal.profile.id]);
    setInterestModal(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
            <Sparkles className="w-3.5 h-3.5" /> {t.discover.kicker}
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
            {t.discover.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {passedIds.length > 0 && (
            <button
              type="button"
              onClick={handleUndoPass}
              className="px-3.5 py-2 rounded-xl border border-[#DFD6C7] bg-white text-xs font-semibold text-[#1F1A17] hover:bg-[#FAF7F2] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {t.discover.undoPass}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${
              showFilters
                ? 'bg-[#8B2635] text-white border-[#8B2635]'
                : 'bg-white border-[#DFD6C7] text-[#1F1A17] hover:bg-[#FAF7F2]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> {t.discover.filters}
          </button>
          <span className="px-3 py-2 rounded-xl bg-[#F4EFE6] text-xs font-semibold text-[#4A413B]">
            {dailyRemaining} {t.discover.introsLeft}
          </span>
        </div>
      </div>

      {showFilters && (
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-white border border-[#EAE2D6] shadow-xs grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#6B615A] mb-1">
              {t.discover.cityLabel}
            </label>
            <ThemedSelect
              value={cityFilter}
              onChange={(val) => setCityFilter(val)}
              label={t.discover.cityLabel}
              className="py-2"
              options={[
                { value: 'All', label: t.discover.allCities },
                ...cityOptions.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>
          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-[#6B615A] mb-1">
              <span>{t.discover.subCommunityLabel}</span>
              {!isPaid && <Lock className="w-3 h-3 text-[#8B2635]" />}
            </label>
            {isPaid ? (
              <ThemedSelect
                value={subCommunityFilter}
                onChange={(val) => setSubCommunityFilter(val)}
                label={t.discover.subCommunityLabel}
                className="py-2"
                options={[
                  { value: 'All', label: t.discover.allSubCommunities },
                  ...subCommunityOptions.map((sc) => ({ value: sc, label: sc })),
                ]}
              />
            ) : (
              <button
                type="button"
                onClick={() => onOpenMembership?.()}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-[#EAE2D6] bg-white text-sm text-[#6B615A] cursor-pointer hover:border-[#8B2635]/40"
              >
                <span className="truncate">
                  {t.discover.allSubCommunities} ({t.discover.lockedFilterHint})
                </span>
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#8B2635]" />
              </button>
            )}
          </div>
          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-[#6B615A] mb-1">
              <span>{t.discover.dietLabel}</span>
              {!isPaid && <Lock className="w-3 h-3 text-[#8B2635]" />}
            </label>
            {isPaid ? (
              <ThemedSelect
                value={dietFilter}
                onChange={(val) => setDietFilter(val as 'All' | DietType)}
                label={t.discover.dietLabel}
                className="py-2"
                options={[
                  { value: 'All', label: t.discover.anyDiet },
                  ...(
                    ['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan', 'Jain'] as DietType[]
                  ).map((d) => ({ value: d, label: t.enums.diet[d] })),
                ]}
              />
            ) : (
              <button
                type="button"
                onClick={() => onOpenMembership?.()}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-[#EAE2D6] bg-white text-sm text-[#6B615A] cursor-pointer hover:border-[#8B2635]/40"
              >
                <span className="truncate">
                  {t.discover.anyDiet} ({t.discover.lockedFilterHint})
                </span>
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#8B2635]" />
              </button>
            )}
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#1F1A17] cursor-pointer py-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#8B2635]"
              />
              {t.discover.verifiedOnlyLabel}
            </label>
          </div>
          {!isPaid && onOpenMembership && (
            <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-[#F4EFE6] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6B615A] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#8B2635]" />
                {t.discover.unlockFiltersCta}
              </span>
              <button
                type="button"
                onClick={onOpenMembership}
                className="font-semibold text-[#8B2635] hover:underline cursor-pointer"
              >
                {t.interests.unlockInsightsBtn} →
              </button>
            </div>
          )}
        </div>
      )}

      {!activeProfile || dailyRemaining <= 0 ? (
        <div className="bg-white rounded-3xl border border-[#EAE2D6] p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F4EFE6] text-[#8B2635] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="font-display text-3xl font-semibold">{t.discover.emptyTitle}</h2>
          <p className="text-sm text-[#6B615A] max-w-md mx-auto">{t.discover.emptyDesc}</p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF7F2] border border-[#EAE2D6] text-xs font-semibold text-[#8B2635]">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {t.discover.resetCountdownLabel}: <strong className="tabular-nums">{resetCountdown}</strong>
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {dailyRemaining <= 0 && !isPaid && onOpenMembership && (
              <button
                type="button"
                onClick={onOpenMembership}
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] text-white text-sm font-semibold cursor-pointer"
              >
                {t.discover.dailyLimitReachedCta}
              </button>
            )}
            {shortlistedIds.length > 0 && onGoToShortlist && (
              <button
                type="button"
                onClick={onGoToShortlist}
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                {t.discover.viewShortlisted} ({shortlistedIds.length})
              </button>
            )}
            {passedIds.length > 0 && dailyRemaining > 0 && (
              <button
                type="button"
                onClick={() => setPassedIds([])}
                className="px-5 py-2.5 rounded-xl bg-[#1F1A17] text-white text-sm font-semibold cursor-pointer"
              >
                {t.discover.revisitPassed}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setCityFilter('All');
                setSubCommunityFilter('All');
                setDietFilter('All');
                setVerifiedOnly(false);
              }}
              className="px-5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm font-semibold cursor-pointer"
            >
              {t.discover.resetFilters}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#EAE2D6] shadow-xs overflow-hidden pb-16 md:pb-0">
          <div className="p-6 sm:p-8 border-b border-[#F4EFE6] flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17]">
                  {activeProfile.name}, {activeProfile.age}
                </h2>
                {activeProfile.verifiedId && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2E6F40]/10 text-[#2E6F40]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {t.discover.idWorkVerified}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4EFE6] text-[#4A413B]">
                  {activeProfile.activeLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#6B615A]">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4 text-[#8B2635]" /> {activeProfile.profession},{' '}
                  {activeProfile.company}
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-[#8B2635]" /> {activeProfile.education}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#8B2635]" /> {activeProfile.city} (
                  {t.discover.familyPrefix} {activeProfile.nativePlace || activeProfile.hometown})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right mr-2">
                <div className="text-xs font-semibold text-[#8B2635]">
                  {activeProfile.compatibilityScore}% {t.discover.valueFit}
                </div>
                <div className="text-[11px] text-[#6B615A]">
                  {t.discover.managedBy} {t.enums.managedBy[activeProfile.managedBy]}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleShortlist(activeProfile.id)}
                title={t.discover.shortlistTitle}
                aria-label={t.discover.shortlistTitle}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  shortlistedIds.includes(activeProfile.id)
                    ? 'bg-[#8B2635]/10 border-[#8B2635] text-[#8B2635]'
                    : 'border-[#DFD6C7] text-[#6B615A] hover:text-[#1F1A17]'
                }`}
              >
                <Bookmark className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setReportTarget(activeProfile)}
                title={t.discover.reportTitle}
                aria-label={t.discover.reportTitle}
                className="p-2.5 rounded-xl border border-[#DFD6C7] text-[#6B615A] hover:text-[#B42318] cursor-pointer"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 sm:px-8 py-3.5 bg-[#FAF7F2] border-b border-[#EAE2D6] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6B615A] mr-1">
              {t.discover.sharedGround}
            </span>
            {activeProfile.sharedGround.map((item) => (
              <span
                key={item}
                className="px-2.5 py-1 rounded-full bg-white border border-[#DFD6C7] text-xs font-medium text-[#1F1A17]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="p-4 sm:p-8 space-y-5">
            {/* Interactive Swipeable Photo Carousel + Primary Prompt */}
            {(() => {
              const photos = activeProfile.photos;
              const safeIndex = Math.min(photoIndex, Math.max(0, photos.length - 1));
              const currentPhoto = photos[safeIndex];
              const activePrompt = activeProfile.prompts[safeIndex] ?? activeProfile.prompts[0];
              const isBlurred = activeProfile.privacyMode === 'Blurred Until Interest';

              return (
                <div className="grid md:grid-cols-2 gap-5 items-stretch">
                  {currentPhoto && (
                    <div className="group relative rounded-2xl overflow-hidden border border-[#EAE2D6] bg-[#FAF7F2]">
                      <div
                        className="aspect-[4/4.3] relative overflow-hidden select-none"
                        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
                        onTouchEnd={(e) => {
                          if (touchStartX === null || photos.length <= 1) return;
                          const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
                          if (dx < -40) setPhotoIndex((i) => (i + 1) % photos.length);
                          if (dx > 40) setPhotoIndex((i) => (i - 1 + photos.length) % photos.length);
                          setTouchStartX(null);
                        }}
                      >
                        <img
                          src={currentPhoto.url}
                          alt={currentPhoto.caption}
                          className={`w-full h-full object-cover transition duration-500 ${
                            isBlurred ? 'blur-lg scale-105' : ''
                          }`}
                        />
                        {isBlurred && (
                          <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center text-white p-4 text-center">
                            <Lock className="w-6 h-6 mb-2" />
                            <span className="text-xs font-semibold">
                              {t.discover.photosUnlockNote}
                            </span>
                          </div>
                        )}

                        {photos.length > 1 && (
                          <>
                            <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
                              <div className="flex gap-1.5 bg-black/35 px-2.5 py-1.5 rounded-full backdrop-blur-xs pointer-events-auto">
                                {photos.map((ph, idx) => (
                                  <button
                                    key={ph.id}
                                    type="button"
                                    onClick={() => setPhotoIndex(idx)}
                                    aria-label={`Photo ${idx + 1}`}
                                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                      idx === safeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/50'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="px-2 py-0.5 rounded-full bg-black/45 text-white text-[10px] font-semibold backdrop-blur-xs">
                                {safeIndex + 1} / {photos.length}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setPhotoIndex((i) => (i - 1 + photos.length) % photos.length)
                              }
                              aria-label="Previous photo"
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
                              aria-label="Next photo"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 flex items-end justify-between gap-2">
                          <span className="text-xs font-medium text-white line-clamp-2">
                            {currentPhoto.caption}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              openInterestModal(
                                activeProfile,
                                `${t.discover.photoPrefix} "${currentPhoto.caption}"`
                              )
                            }
                            className="shrink-0 px-3 py-1.5 rounded-full bg-white text-[#8B2635] hover:bg-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <Heart className="w-3.5 h-3.5 fill-[#8B2635]" /> {t.discover.respondPhoto}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activePrompt && (
                    <div className="p-5 rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2] flex flex-col justify-center">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
                        {t.enums.promptCategory[activePrompt.category]} • {activePrompt.question}
                      </div>
                      <p className="text-base text-[#1F1A17] leading-relaxed mb-4">
                        “{activePrompt.answer}”
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          openInterestModal(
                            activeProfile,
                            `${t.discover.promptPrefix} "${activePrompt.question}"`
                          )
                        }
                        className="text-xs font-semibold text-[#8B2635] hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" /> {t.discover.replyPromptFull}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Progressive Disclosure Toggle */}
            <button
              type="button"
              onClick={() => setShowFullDetails((v) => !v)}
              className="w-full py-2.5 px-4 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2] hover:bg-[#F4EFE6] text-xs font-semibold text-[#1F1A17] flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              {showFullDetails ? (
                <>
                  {t.discover.hideFullDetails} <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  {t.discover.showFullDetails} <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>

            {showFullDetails && (
              <div className="space-y-5 pt-1">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                    <div className="text-[11px] uppercase text-[#6B615A] font-semibold">
                      {t.discover.timelineLabel}
                    </div>
                    <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">
                      {t.enums.timeline[activeProfile.timeline]}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                    <div className="text-[11px] uppercase text-[#6B615A] font-semibold">
                      {t.discover.rootsLabel}
                    </div>
                    <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">
                      {activeProfile.faith} • {activeProfile.subCommunity || activeProfile.community}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                    <div className="text-[11px] uppercase text-[#6B615A] font-semibold">
                      {t.discover.dietHeightLabel}
                    </div>
                    <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">
                      {t.enums.diet[activeProfile.diet]} • {activeProfile.height}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                    <div className="text-[11px] uppercase text-[#6B615A] font-semibold">
                      {t.discover.relocationLabel}
                    </div>
                    <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">
                      {t.enums.relocation[activeProfile.relocation]}
                    </div>
                  </div>
                </div>

                {(activeProfile.nativePlace ||
                  activeProfile.mamakul ||
                  activeProfile.gotra ||
                  activeProfile.rashi ||
                  activeProfile.annualIncomeRange) && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2]/80 border border-[#EAE2D6] space-y-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B2635]">
                      {t.discover.culturalDetailsTitle}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-[#4A413B]">
                      {activeProfile.nativePlace && (
                        <div>
                          <strong className="text-[#1F1A17]">{t.discover.nativePlace}:</strong>{' '}
                          {activeProfile.nativePlace}
                        </div>
                      )}
                      {activeProfile.mamakul && (
                        <div>
                          <strong className="text-[#1F1A17]">{t.discover.mamakul}:</strong>{' '}
                          {activeProfile.mamakul}
                        </div>
                      )}
                      {(activeProfile.gotra || activeProfile.rashi || activeProfile.nakshatra) && (
                        <div>
                          <strong className="text-[#1F1A17]">{t.discover.rashiNakshatra}:</strong>{' '}
                          {[activeProfile.gotra, activeProfile.rashi, activeProfile.nakshatra]
                            .filter(Boolean)
                            .join(' • ')}
                        </div>
                      )}
                      {activeProfile.manglik && (
                        <div>
                          <strong className="text-[#1F1A17]">{t.discover.manglik}:</strong>{' '}
                          {t.enums.manglik[activeProfile.manglik]}
                        </div>
                      )}
                      {activeProfile.annualIncomeRange && (
                        <div>
                          <strong className="text-[#1F1A17]">{t.discover.income}:</strong>{' '}
                          {activeProfile.annualIncomeRange}
                        </div>
                      )}
                      {activeProfile.familyBackground?.familyValues && (
                        <div>
                          <strong className="text-[#1F1A17]">{t.discover.familyValues}:</strong>{' '}
                          {t.enums.familyValues[activeProfile.familyBackground.familyValues]}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeProfile.matchNote && (
                  <div className="p-4 rounded-2xl bg-[#FFF9F0] border border-[#F0DEC0] flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-[#A16207] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#A16207] mb-0.5">
                        {t.discover.matchNoteFrom} {activeProfile.name.split(' ')[0]}
                      </div>
                      <p className="text-sm text-[#4A413B] leading-relaxed">
                        {activeProfile.matchNote}
                      </p>
                    </div>
                  </div>
                )}

                {activeProfile.prompts.slice(activeProfile.photos.length).map((prompt) => (
                  <div
                    key={prompt.id}
                    className="p-5 rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2]"
                  >
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
                      {t.enums.promptCategory[prompt.category]} • {prompt.question}
                    </div>
                    <p className="text-base text-[#1F1A17] leading-relaxed mb-3">“{prompt.answer}”</p>
                    <button
                      type="button"
                      onClick={() =>
                        openInterestModal(activeProfile, `${t.discover.promptPrefix} "${prompt.question}"`)
                      }
                      className="text-xs font-semibold text-[#8B2635] hover:underline flex items-center gap-1.5 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" /> {t.discover.replyPromptShort}
                    </button>
                  </div>
                ))}

                {activeProfile.familyTake && (
                  <div className="p-5 rounded-2xl bg-[#F4EFE6] border border-[#E4D9C8] flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#8B2635]/10 text-[#8B2635] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#1F1A17]">
                        {t.discover.familyTakeTitle} • {activeProfile.familyTake.authorName} (
                        {activeProfile.familyTake.relation})
                      </div>
                      <p className="text-sm text-[#4A413B] italic mt-1">
                        “{activeProfile.familyTake.quote}”
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky thumb-friendly action bar on mobile, docked footer on desktop */}
          <div className="fixed bottom-16 inset-x-0 z-30 md:static px-3 py-2.5 sm:px-6 sm:py-4 bg-white/95 md:bg-[#FAF7F2] backdrop-blur-md border-t border-[#EAE2D6] flex items-center justify-between gap-2 sm:gap-4 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:shadow-none">
            <button
              type="button"
              onClick={() => handlePass(activeProfile.id)}
              className="px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl border border-[#DFD6C7] bg-white hover:bg-[#F4EFE6] text-xs sm:text-sm font-semibold text-[#4A413B] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>{t.discover.notAFit}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleShortlist(activeProfile.id)}
              className={`md:hidden px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                shortlistedIds.includes(activeProfile.id)
                  ? 'bg-[#8B2635]/10 border-[#8B2635] text-[#8B2635]'
                  : 'border-[#DFD6C7] bg-white text-[#4A413B]'
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" />
              <span>
                {shortlistedIds.includes(activeProfile.id) ? t.discover.savedBtn : t.discover.saveBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                openInterestModal(
                  activeProfile,
                  activeProfile.prompts[0]
                    ? `${t.discover.promptPrefix} "${activeProfile.prompts[0].question}"`
                    : `${t.discover.profilePrefix} ${activeProfile.name}`
                )
              }
              className="flex-1 md:flex-none px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-white shrink-0" />
              <span className="truncate">{t.discover.sendInterestBtn}</span>
            </button>
          </div>
        </div>
      )}

      {interestModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={submitInterest}
            className="w-full max-w-lg bg-white rounded-3xl border border-[#EAE2D6] p-6 sm:p-7 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
                  {t.discover.modalKicker}
                </span>
                <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">
                  {t.discover.modalTitlePrefix} {interestModal.profile.name.split(' ')[0]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInterestModal(null)}
                aria-label={t.discover.cancel}
                className="p-1.5 rounded-lg hover:bg-[#F4EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6] text-xs text-[#4A413B]">
              <strong>{t.discover.respondingTo}</strong> {interestModal.anchoredTarget}
            </div>

            <div>
              <div className="text-xs font-semibold text-[#6B615A] mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#8B2635]" /> {t.discover.convoStartersHeading}
              </div>
              <p className="text-[11px] text-[#6B615A] mb-2">{t.discover.tapQuestionHint}</p>
              <div className="grid gap-2 max-h-40 overflow-y-auto pr-0.5">
                {getSuggestedQuestions(
                  interestModal.profile,
                  viewerProfile,
                  interestModal.anchoredTarget,
                  locale
                ).map((starter) => {
                  const isSelected = noteText.trim() === starter.trim();
                  return (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => setNoteText(starter)}
                      className={`w-full text-left text-xs px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#8B2635]/10 border-[#8B2635] text-[#8B2635] font-semibold'
                          : 'bg-[#FAF7F2] border-[#EAE2D6] hover:bg-[#F4EFE6] text-[#1F1A17]'
                      }`}
                    >
                      {starter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.discover.personalNoteLabel}
              </label>
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={`${t.discover.personalNotePlaceholderPrefix} ${interestModal.profile.name.split(' ')[0]}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm focus:outline-none focus:ring-2 focus:ring-[#8B2635]/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center justify-between p-3 rounded-xl border border-[#EAE2D6] bg-[#FAF7F2] cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-[#1F1A17]">
                    {t.discover.priorityNoteTitle}
                  </div>
                  <div className="text-[11px] text-[#6B615A]">
                    {t.discover.priorityNoteDescPrefix} ({priorityRemaining} {t.discover.leftSuffix})
                  </div>
                </div>
                <input
                  type="checkbox"
                  disabled={priorityRemaining <= 0}
                  checked={usePriority}
                  onChange={(e) => setUsePriority(e.target.checked)}
                  className="w-4 h-4 accent-[#8B2635]"
                />
              </label>
              {priorityRemaining <= 0 && onOpenMembership && (
                <button
                  type="button"
                  onClick={() => {
                    setInterestModal(null);
                    onOpenMembership();
                  }}
                  className="text-[11px] font-semibold text-[#8B2635] hover:underline cursor-pointer px-1"
                >
                  {t.discover.priorityExhaustedCta} →
                </button>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setInterestModal(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B615A] hover:bg-[#F4EFE6] cursor-pointer"
              >
                {t.discover.cancel}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold cursor-pointer"
              >
                {t.discover.sendInterestSubmit}
              </button>
            </div>
          </form>
        </div>
      )}

      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">
              {t.discover.reportModalTitlePrefix} {reportTarget.name}
            </h3>
            <p className="text-xs text-[#6B615A]">{t.discover.reportModalDesc}</p>
            <ThemedSelect
              value={reportReason}
              onChange={(val) => setReportReason(val)}
              label={`${t.discover.reportModalTitlePrefix} ${reportTarget.name}`}
              options={t.discover.reportReasons.map((reason) => ({ value: reason, label: reason }))}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#6B615A] cursor-pointer"
              >
                {t.discover.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onReportProfile(reportTarget, reportReason);
                  setPassedIds((prev) => [...prev, reportTarget.id]);
                  setReportTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#B42318] text-white text-sm font-semibold cursor-pointer"
              >
                {t.discover.submitReportBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
