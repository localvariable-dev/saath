/** Bilingual interests inbox showing received notes, sent interests, and shortlisted profiles. */
import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Heart, Lock, Sparkles, X } from 'lucide-react';
import { InterestItem, MembershipTierName, Profile } from '../types';
import { useLocale } from '../i18n/LocaleContext';

interface InterestsViewProps {
  interests: InterestItem[];
  shortlistedProfiles: Profile[];
  membership: MembershipTierName;
  shortlistedByCount?: number;
  initialTab?: 'received' | 'sent' | 'shortlisted';
  onAcceptInterest: (interest: InterestItem) => void;
  onDeclineInterest: (interestId: string, reason?: string) => void;
  onGoToDiscover: () => void;
  onOpenMembership?: () => void;
}

export const InterestsView: React.FC<InterestsViewProps> = ({
  interests,
  shortlistedProfiles,
  membership,
  shortlistedByCount = 0,
  initialTab,
  onAcceptInterest,
  onDeclineInterest,
  onGoToDiscover,
  onOpenMembership,
}) => {
  const { t } = useLocale();
  const isPaid = membership !== 'Free';
  const [tab, setTab] = useState<'received' | 'sent' | 'shortlisted'>(initialTab ?? 'received');

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);
  const [declineTarget, setDeclineTarget] = useState<InterestItem | null>(null);
  const [declineReason, setDeclineReason] = useState(t.interests.declineReasons[0]);

  useEffect(() => {
    setDeclineReason(t.interests.declineReasons[0]);
  }, [t]);

  const received = interests.filter((i) => i.direction === 'received' && i.status === 'pending');
  const sent = interests.filter((i) => i.direction === 'sent');

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">{t.interests.title}</h1>
          <p className="text-sm text-[#6B615A]">{t.interests.subtitle}</p>
        </div>

        <div className="px-3.5 py-2 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6] text-xs flex items-center gap-2">
          {isPaid ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#8B2635] shrink-0" />
              <span className="text-[#1F1A17] font-medium">
                {t.interests.shortlistedByPrefix} <strong>{shortlistedByCount}</strong>{' '}
                {t.interests.shortlistedBySuffix}
              </span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-[#8B2635] shrink-0" />
              <span className="text-[#6B615A]">{t.interests.shortlistedByLockedDesc}</span>
              {onOpenMembership && (
                <button
                  type="button"
                  onClick={onOpenMembership}
                  className="font-semibold text-[#8B2635] hover:underline shrink-0 cursor-pointer"
                >
                  {t.interests.unlockInsightsBtn}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#EAE2D6] mb-6">
        <button
          type="button"
          onClick={() => setTab('received')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            tab === 'received'
              ? 'border-[#8B2635] text-[#8B2635]'
              : 'border-transparent text-[#6B615A] hover:text-[#1F1A17]'
          }`}
        >
          {t.interests.tabReceived} ({received.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('sent')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            tab === 'sent'
              ? 'border-[#8B2635] text-[#8B2635]'
              : 'border-transparent text-[#6B615A] hover:text-[#1F1A17]'
          }`}
        >
          {t.interests.tabSent} ({sent.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('shortlisted')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition cursor-pointer ${
            tab === 'shortlisted'
              ? 'border-[#8B2635] text-[#8B2635]'
              : 'border-transparent text-[#6B615A] hover:text-[#1F1A17]'
          }`}
        >
          {t.interests.tabShortlisted} ({shortlistedProfiles.length})
        </button>
      </div>

      {tab === 'received' && (
        <div className="space-y-4">
          {received.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EAE2D6] p-10 text-center space-y-3">
              <Heart className="w-8 h-8 text-[#8B2635] mx-auto" />
              <h3 className="font-display text-2xl font-semibold">{t.interests.allCaughtUp}</h3>
              <p className="text-sm text-[#6B615A]">{t.interests.allCaughtUpDesc}</p>
              <button
                type="button"
                onClick={onGoToDiscover}
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] text-white text-sm font-semibold cursor-pointer"
              >
                {t.interests.goToDiscover}
              </button>
            </div>
          ) : (
            received.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-[#EAE2D6] p-5 sm:p-6 flex flex-col sm:flex-row gap-5 shadow-xs"
              >
                <img
                  src={item.profile.photos[0]?.url}
                  alt={item.profile.name}
                  className="w-24 h-28 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl font-semibold">
                        {item.profile.name}, {item.profile.age}
                      </h3>
                      {item.profile.verifiedId && <CheckCircle2 className="w-4 h-4 text-[#2E6F40]" />}
                      {item.isPriority && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF4E0] text-[#9A5B13]">
                          <Sparkles className="w-3 h-3" /> {t.interests.priorityNote}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#6B615A]">{item.timestamp}</span>
                  </div>

                  <p className="text-xs text-[#6B615A]">
                    {item.profile.profession} • {item.profile.city} •{' '}
                    {t.enums.timeline[item.profile.timeline]}
                  </p>

                  <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6] space-y-1">
                    <div className="text-[11px] font-semibold text-[#8B2635]">
                      {item.anchoredTarget}
                    </div>
                    <p className="text-sm text-[#1F1A17]">
                      “{item.note || t.interests.sentInterestFallback}”
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onAcceptInterest(item)}
                      className="px-4 py-2 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" /> {t.interests.acceptStartChat}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeclineTarget(item)}
                      className="px-4 py-2 rounded-xl border border-[#DFD6C7] hover:bg-[#F4EFE6] text-xs font-semibold text-[#4A413B] flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-4 h-4" /> {t.interests.declineKindly}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'sent' && (
        <div className="space-y-4">
          {sent.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EAE2D6] p-8 text-center text-sm text-[#6B615A]">
              {t.interests.sentEmpty}
            </div>
          ) : (
            sent.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#EAE2D6] p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.profile.photos[0]?.url}
                    alt={item.profile.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                  <div>
                    <div className="font-semibold text-sm text-[#1F1A17]">
                      {item.profile.name}, {item.profile.age} • {item.profile.city}
                    </div>
                    <div className="text-xs text-[#6B615A]">{item.anchoredTarget}</div>
                    {item.note && (
                      <div className="text-xs text-[#4A413B] italic mt-1">“{item.note}”</div>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F4EFE6] text-[#4A413B] shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {item.status === 'accepted'
                    ? t.interests.acceptedStatus
                    : item.status === 'declined'
                    ? t.interests.declinedStatus
                    : t.interests.awaitingReply}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'shortlisted' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {shortlistedProfiles.length === 0 ? (
            <div className="sm:col-span-2 bg-white rounded-3xl border border-[#EAE2D6] p-8 text-center text-sm text-[#6B615A]">
              {t.interests.shortlistedEmpty}
            </div>
          ) : (
            shortlistedProfiles.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-[#EAE2D6] p-4 flex items-center gap-4"
              >
                <img
                  src={p.photos[0]?.url}
                  alt={p.name}
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div>
                  <div className="font-semibold text-sm">
                    {p.name}, {p.age}
                  </div>
                  <div className="text-xs text-[#6B615A]">
                    {p.profession} • {p.city}
                  </div>
                  <div className="text-xs text-[#8B2635] font-medium mt-1">
                    {p.compatibilityScore}% {t.interests.valueFit}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {declineTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">{t.interests.declineModalTitle}</h3>
            <p className="text-xs text-[#6B615A]">
              {t.interests.declineModalDescPrefix}{' '}
              {declineTarget.profile.name.split(' ')[0]} {t.interests.declineModalDescSuffix}
            </p>
            <select
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
            >
              {t.interests.declineReasons.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeclineTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#6B615A] cursor-pointer"
              >
                {t.interests.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeclineInterest(declineTarget.id, declineReason);
                  setDeclineTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#1F1A17] text-white text-sm font-semibold cursor-pointer"
              >
                {t.interests.sendPoliteDecline}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
