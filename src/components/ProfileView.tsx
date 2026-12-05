/** User profile editor, Discreet Mode controls, Family Take invite, and preferences. */
import React, { useState } from 'react';
import { CheckCircle2, Copy, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { PrivacyMode, UserAccount } from '../types';

interface ProfileViewProps {
  account: UserAccount;
  onUpdateAccount: (updated: UserAccount) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ account, onUpdateAccount }) => {
  const [savedToast, setSavedToast] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [matchNote, setMatchNote] = useState(account.profile.matchNote ?? '');
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>(account.profile.privacyMode);
  const [verifiedOnly, setVerifiedOnly] = useState(account.preferences.verifiedOnly);
  const [ageMin, setAgeMin] = useState(account.preferences.ageRange[0]);
  const [ageMax, setAgeMax] = useState(account.preferences.ageRange[1]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAccount({
      ...account,
      profile: {
        ...account.profile,
        matchNote: matchNote.trim() || undefined,
        privacyMode,
      },
      preferences: {
        ...account.preferences,
        verifiedOnly,
        ageRange: [ageMin, ageMax],
      },
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">My Profile & Privacy</h1>
          <p className="text-sm text-[#6B615A]">
            Keep your intentions, Match Note, and partner preferences up to date.
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-[#2E6F40]/10 text-[#2E6F40] text-xs font-semibold flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" /> ID & Workplace Verified
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-[#EAE2D6] p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <img
          src={account.profile.photos[0]?.url}
          alt={account.profile.name}
          className="w-20 h-20 rounded-2xl object-cover"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-semibold">
              {account.profile.name}, {account.profile.age}
            </h2>
            <CheckCircle2 className="w-4 h-4 text-[#2E6F40]" />
          </div>
          <p className="text-sm text-[#6B615A]">
            {account.profile.profession} at {account.profile.company} • {account.profile.city}
          </p>
          <p className="text-xs text-[#8B2635] font-medium mt-1">
            Managed by: {account.profile.managedBy} • Timeline: {account.profile.timeline}
          </p>
        </div>
      </div>

      <div className="bg-[#F4EFE6] rounded-3xl border border-[#E4D9C8] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 text-[#8B2635] mt-0.5 shrink-0" />
          <div>
            <h3 className="font-semibold text-sm text-[#1F1A17]">Family’s & Friends’ Take</h3>
            <p className="text-xs text-[#4A413B] mt-0.5">
              Current quote from {account.profile.familyTake?.authorName} ({account.profile.familyTake?.relation}): “
              {account.profile.familyTake?.quote}”
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setCopiedInvite(true);
            setTimeout(() => setCopiedInvite(false), 2000);
          }}
          className="shrink-0 px-4 py-2 rounded-xl bg-white border border-[#DFD6C7] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          {copiedInvite ? 'Invite Link Copied!' : 'Invite Family Member'}
        </button>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-[#EAE2D6] p-6 space-y-6">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Match Note (Shown Before Matching)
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
            <Lock className="w-3.5 h-3.5" /> Photo & Profile Privacy
          </label>
          <select
            value={privacyMode}
            onChange={(e) => setPrivacyMode(e.target.value as PrivacyMode)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
          >
            <option value="Open to Verified">Open to Verified Members</option>
            <option value="Blurred Until Interest">Blurred Until Mutual Interest</option>
            <option value="Discreet (No Public Search)">Discreet (No Public Search)</option>
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#6B615A] mb-1">
              Preferred Age Range
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={ageMin}
                onChange={(e) => setAgeMin(Number(e.target.value))}
                className="w-24 px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
              <span className="text-xs text-[#6B615A]">to</span>
              <input
                type="number"
                value={ageMax}
                onChange={(e) => setAgeMax(Number(e.target.value))}
                className="w-24 px-3 py-2 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer py-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#8B2635]"
              />
              Show me ID-verified profiles only
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#EAE2D6]">
          {savedToast ? (
            <span className="text-xs font-semibold text-[#2E6F40]">Changes saved to your profile ✓</span>
          ) : (
            <span className="text-xs text-[#6B615A]">Changes take effect immediately</span>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
