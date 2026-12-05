/** Curated daily discovery feed with filters, shortlist, and Convo Starters modal. */
import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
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
import { DietType, Profile } from '../types';

interface DiscoverViewProps {
  profiles: Profile[];
  dailyRemaining: number;
  priorityRemaining: number;
  shortlistedIds: string[];
  onToggleShortlist: (profileId: string) => void;
  onSendInterest: (profile: Profile, anchoredTarget: string, note: string, isPriority: boolean) => void;
  onReportProfile: (profile: Profile, reason: string) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  profiles,
  dailyRemaining,
  priorityRemaining,
  shortlistedIds,
  onToggleShortlist,
  onSendInterest,
  onReportProfile,
}) => {
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const [cityFilter, setCityFilter] = useState('All');
  const [dietFilter, setDietFilter] = useState<'All' | DietType>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [interestModal, setInterestModal] = useState<{
    profile: Profile;
    anchoredTarget: string;
  } | null>(null);
  const [noteText, setNoteText] = useState('');
  const [usePriority, setUsePriority] = useState(false);

  const [reportTarget, setReportTarget] = useState<Profile | null>(null);
  const [reportReason, setReportReason] = useState('Misleading profile information');

  const visibleProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (passedIds.includes(p.id) || sentIds.includes(p.id)) return false;
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      if (dietFilter !== 'All' && p.diet !== dietFilter) return false;
      if (verifiedOnly && !(p.verifiedId && p.verifiedWork)) return false;
      return true;
    });
  }, [profiles, passedIds, sentIds, cityFilter, dietFilter, verifiedOnly]);

  const activeProfile = visibleProfiles[0];

  const handlePass = (id: string) => {
    setPassedIds((prev) => [...prev, id]);
  };

  const handleUndoPass = () => {
    setPassedIds((prev) => prev.slice(0, -1));
  };

  const openInterestModal = (profile: Profile, anchoredTarget: string) => {
    setInterestModal({ profile, anchoredTarget });
    setNoteText('');
    setUsePriority(false);
  };

  const submitInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interestModal) return;
    onSendInterest(interestModal.profile, interestModal.anchoredTarget, noteText.trim(), usePriority);
    setSentIds((prev) => [...prev, interestModal.profile.id]);
    setInterestModal(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
            <Sparkles className="w-3.5 h-3.5" /> Today’s Curated Introductions
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
            Thoughtful matches, not an endless feed
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {passedIds.length > 0 && (
            <button
              type="button"
              onClick={handleUndoPass}
              className="px-3.5 py-2 rounded-xl border border-[#DFD6C7] bg-white text-xs font-semibold text-[#1F1A17] hover:bg-[#FAF7F2] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Undo Pass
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
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>
          <span className="px-3 py-2 rounded-xl bg-[#F4EFE6] text-xs font-semibold text-[#4A413B]">
            {dailyRemaining} intros left today
          </span>
        </div>
      </div>

      {showFilters && (
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-white border border-[#EAE2D6] shadow-xs grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#6B615A] mb-1">City</label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm bg-white"
            >
              <option value="All">All Cities</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi NCR">Delhi NCR</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6B615A] mb-1">Diet</label>
            <select
              value={dietFilter}
              onChange={(e) => setDietFilter(e.target.value as 'All' | DietType)}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm bg-white"
            >
              <option value="All">Any Diet</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#1F1A17] cursor-pointer py-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#8B2635]"
              />
              ID & Work Verified Only
            </label>
          </div>
        </div>
      )}

      {!activeProfile ? (
        <div className="bg-white rounded-3xl border border-[#EAE2D6] p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F4EFE6] text-[#8B2635] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="font-display text-3xl font-semibold">You’ve reviewed today’s curated set</h2>
          <p className="text-sm text-[#6B615A] max-w-md mx-auto">
            Capping daily introductions prevents swipe fatigue and keeps every conversation intentional. New curated profiles arrive tomorrow at 9:00 AM, or you can adjust your filters.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            {passedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setPassedIds([])}
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] text-white text-sm font-semibold cursor-pointer"
              >
                Revisit Passed Profiles
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setCityFilter('All');
                setDietFilter('All');
                setVerifiedOnly(false);
              }}
              className="px-5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#EAE2D6] shadow-xs overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-[#F4EFE6] flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17]">
                  {activeProfile.name}, {activeProfile.age}
                </h2>
                {activeProfile.verifiedId && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2E6F40]/10 text-[#2E6F40]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> ID & Work Verified
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4EFE6] text-[#4A413B]">
                  {activeProfile.activeLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#6B615A]">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4 text-[#8B2635]" /> {activeProfile.profession}, {activeProfile.company}
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-[#8B2635]" /> {activeProfile.education}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#8B2635]" /> {activeProfile.city} (Family: {activeProfile.hometown})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right mr-2">
                <div className="text-xs font-semibold text-[#8B2635]">
                  {activeProfile.compatibilityScore}% Value Fit
                </div>
                <div className="text-[11px] text-[#6B615A]">Managed by {activeProfile.managedBy}</div>
              </div>
              <button
                type="button"
                onClick={() => onToggleShortlist(activeProfile.id)}
                title="Shortlist profile"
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
                title="Report or hide profile"
                className="p-2.5 rounded-xl border border-[#DFD6C7] text-[#6B615A] hover:text-[#B42318] cursor-pointer"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 sm:px-8 py-3.5 bg-[#FAF7F2] border-b border-[#EAE2D6] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6B615A] mr-1">Shared ground:</span>
            {activeProfile.sharedGround.map((item) => (
              <span
                key={item}
                className="px-2.5 py-1 rounded-full bg-white border border-[#DFD6C7] text-xs font-medium text-[#1F1A17]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                <div className="text-[11px] uppercase text-[#6B615A] font-semibold">Timeline</div>
                <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">{activeProfile.timeline}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                <div className="text-[11px] uppercase text-[#6B615A] font-semibold">Roots</div>
                <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">
                  {activeProfile.faith} • {activeProfile.community}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                <div className="text-[11px] uppercase text-[#6B615A] font-semibold">Diet & Height</div>
                <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">
                  {activeProfile.diet} • {activeProfile.height}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6]">
                <div className="text-[11px] uppercase text-[#6B615A] font-semibold">Relocation</div>
                <div className="text-sm font-semibold text-[#1F1A17] mt-0.5">{activeProfile.relocation}</div>
              </div>
            </div>

            {activeProfile.matchNote && (
              <div className="p-4 rounded-2xl bg-[#FFF9F0] border border-[#F0DEC0] flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-[#A16207] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#A16207] mb-0.5">
                    Match Note from {activeProfile.name.split(' ')[0]}
                  </div>
                  <p className="text-sm text-[#4A413B] leading-relaxed">{activeProfile.matchNote}</p>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {activeProfile.photos.map((photo, index) => {
                const isBlurred = activeProfile.privacyMode === 'Blurred Until Interest';
                return (
                  <div key={photo.id} className="group relative rounded-2xl overflow-hidden border border-[#EAE2D6] bg-[#FAF7F2]">
                    <div className="aspect-[4/4.5] relative overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        className={`w-full h-full object-cover transition duration-500 ${
                          isBlurred ? 'blur-lg scale-105' : 'group-hover:scale-[1.02]'
                        }`}
                      />
                      {isBlurred && (
                        <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center text-white p-4 text-center">
                          <Lock className="w-6 h-6 mb-2" />
                          <span className="text-xs font-semibold">
                            Photos unlock upon mutual interest
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 flex items-end justify-between gap-2">
                        <span className="text-xs font-medium text-white">{photo.caption}</span>
                        <button
                          type="button"
                          onClick={() => openInterestModal(activeProfile, `Photo: "${photo.caption}"`)}
                          className="shrink-0 px-3 py-1.5 rounded-full bg-white text-[#8B2635] hover:bg-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-[#8B2635]" /> Respond
                        </button>
                      </div>
                    </div>

                    {activeProfile.prompts[index] && (
                      <div className="p-5 bg-white border-t border-[#EAE2D6]">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
                          {activeProfile.prompts[index].category} • {activeProfile.prompts[index].question}
                        </div>
                        <p className="text-sm text-[#1F1A17] leading-relaxed mb-4">
                          “{activeProfile.prompts[index].answer}”
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            openInterestModal(
                              activeProfile,
                              `Prompt: "${activeProfile.prompts[index].question}"`
                            )
                          }
                          className="text-xs font-semibold text-[#8B2635] hover:underline flex items-center gap-1.5 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5" /> Reply to this prompt with a note →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {activeProfile.prompts.slice(activeProfile.photos.length).map((prompt) => (
              <div key={prompt.id} className="p-5 rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
                  {prompt.category} • {prompt.question}
                </div>
                <p className="text-base text-[#1F1A17] leading-relaxed mb-3">“{prompt.answer}”</p>
                <button
                  type="button"
                  onClick={() => openInterestModal(activeProfile, `Prompt: "${prompt.question}"`)}
                  className="text-xs font-semibold text-[#8B2635] hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5" /> Reply to this prompt →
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
                    Family’s Take • {activeProfile.familyTake.authorName} ({activeProfile.familyTake.relation})
                  </div>
                  <p className="text-sm text-[#4A413B] italic mt-1">“{activeProfile.familyTake.quote}”</p>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-[#FAF7F2] border-t border-[#EAE2D6] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handlePass(activeProfile.id)}
              className="px-5 py-3 rounded-xl border border-[#DFD6C7] bg-white hover:bg-[#F4EFE6] text-sm font-semibold text-[#4A413B] flex items-center gap-2 cursor-pointer"
            >
              <X className="w-4 h-4" /> Not a fit
            </button>

            <button
              type="button"
              onClick={() =>
                openInterestModal(
                  activeProfile,
                  activeProfile.prompts[0]
                    ? `Prompt: "${activeProfile.prompts[0].question}"`
                    : `Profile: ${activeProfile.name}`
                )
              }
              className="px-6 py-3 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-white" /> Send Interest with Note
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
                  Send Thoughtful Interest
                </span>
                <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">
                  Connect with {interestModal.profile.name.split(' ')[0]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInterestModal(null)}
                className="p-1.5 rounded-lg hover:bg-[#F4EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE2D6] text-xs text-[#4A413B]">
              <strong>Responding to:</strong> {interestModal.anchoredTarget}
            </div>

            <div>
              <div className="text-xs font-semibold text-[#6B615A] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#8B2635]" /> Convo Starter Ideas (tap to inspire, edit in your voice)
              </div>
              <div className="flex flex-wrap gap-2">
                {interestModal.profile.convoStarters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => setNoteText(starter + ' — ')}
                    className="text-left text-xs px-3 py-1.5 rounded-full bg-[#F4EFE6] hover:bg-[#EAE2D6] text-[#1F1A17] transition cursor-pointer"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                Your Personal Note (Interests with a note are 2x more likely to lead to a conversation)
              </label>
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={`Write a warm note to ${interestModal.profile.name.split(' ')[0]}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm focus:outline-none focus:ring-2 focus:ring-[#8B2635]/30"
              />
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl border border-[#EAE2D6] bg-[#FAF7F2] cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-[#1F1A17]">Send as Priority Note</div>
                <div className="text-[11px] text-[#6B615A]">
                  Highlights your message at the top of their inbox ({priorityRemaining} left)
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

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setInterestModal(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B615A] hover:bg-[#F4EFE6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold cursor-pointer"
              >
                Send Interest
              </button>
            </div>
          </form>
        </div>
      )}

      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">Report or Hide {reportTarget.name}</h3>
            <p className="text-xs text-[#6B615A]">
              Your report is confidential. We review safety reports within 4 hours and notify you of the outcome.
            </p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
            >
              <option>Misleading profile information</option>
              <option>Suspicious or commercial solicitation</option>
              <option>Inappropriate photos or text</option>
              <option>Already married / misrepresented intent</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#6B615A] cursor-pointer"
              >
                Cancel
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
                Submit Report & Hide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
