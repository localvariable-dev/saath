/** Reusable Marathi-friendly Family Biodata Card modal respecting PrivacyMode. */
import React, { useState } from 'react';
import { Check, Copy, Lock, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { Profile } from '../types';
import { useLocale } from '../i18n/LocaleContext';

interface FamilyBiodataModalProps {
  profile: Profile;
  /** When true (e.g. already matched in Chat), blurred-until-interest photos are unlocked. */
  isMatchedContext?: boolean;
  /** Free tier includes subtle Saath attribution footer; paid plans share clean biodata. */
  includeSaathFooter?: boolean;
  onClose: () => void;
}

export const FamilyBiodataModal: React.FC<FamilyBiodataModalProps> = ({
  profile,
  isMatchedContext = false,
  includeSaathFooter = true,
  onClose,
}) => {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  const shouldBlurPhoto =
    profile.privacyMode === 'Discreet (No Public Search)' ||
    (profile.privacyMode === 'Blurred Until Interest' && !isMatchedContext);

  const horoscopeParts = [profile.gotra, profile.rashi, profile.nakshatra]
    .filter(Boolean)
    .join(' • ');

  const buildBiodataText = () =>
    [
      `*${t.biodata.title} — ${profile.name} (${profile.age}, ${profile.height})*`,
      `• *${t.biodata.education}:* ${profile.education}`,
      `• *${t.biodata.profession}:* ${profile.profession}, ${profile.company}`,
      profile.annualIncomeRange ? `• *${t.biodata.income}:* ${profile.annualIncomeRange}` : '',
      `• *${t.biodata.currentCity}:* ${profile.city}`,
      profile.nativePlace ? `• *${t.biodata.nativePlace}:* ${profile.nativePlace}` : '',
      profile.mamakul ? `• *${t.biodata.mamakul}:* ${profile.mamakul}` : '',
      `• *${t.biodata.roots}:* ${profile.faith} • ${profile.subCommunity || profile.community}`,
      horoscopeParts ? `• *${t.biodata.horoscope}:* ${horoscopeParts}` : '',
      profile.manglik ? `• *${t.biodata.manglik}:* ${t.enums.manglik[profile.manglik]}` : '',
      `• *${t.biodata.diet}:* ${t.enums.diet[profile.diet]}`,
      profile.familyBackground?.fatherOccupation
        ? `• *${t.biodata.father}:* ${profile.familyBackground.fatherOccupation}`
        : '',
      profile.familyBackground?.motherOccupation
        ? `• *${t.biodata.mother}:* ${profile.familyBackground.motherOccupation}`
        : '',
      profile.familyBackground?.siblings
        ? `• *${t.biodata.siblings}:* ${profile.familyBackground.siblings}`
        : '',
      ...(includeSaathFooter ? ['', `_${t.biodata.whatsappFooter}_`] : []),
    ]
      .filter((line) => line !== undefined)
      .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      .join('\n');

  const handleCopy = () => {
    const text = buildBiodataText().replace(/\*/g, '').replace(/_/g, '');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleShareWhatsApp = () => {
    const text = buildBiodataText();
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-[#EAE2D6] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">
              {t.biodata.title}
            </h3>
            <p className="text-xs text-[#6B615A] mt-0.5">{t.biodata.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.biodata.closeBtn}
            className="p-1.5 rounded-lg hover:bg-[#F4EFE6] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#DFD6C7] space-y-4">
          {/* Header with photo respecting PrivacyMode */}
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#DFD6C7] shrink-0 bg-[#EAE2D6]">
              {profile.photos[0]?.url && (
                <img
                  src={profile.photos[0].url}
                  alt={profile.name}
                  className={`w-full h-full object-cover ${shouldBlurPhoto ? 'blur-md scale-110' : ''}`}
                />
              )}
              {shouldBlurPhoto && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white">
                  <Lock className="w-4 h-4" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display text-xl font-semibold text-[#1F1A17]">
                  {profile.name}, {profile.age} ({profile.height})
                </span>
                {profile.verifiedId && (
                  <ShieldCheck className="w-4 h-4 text-[#2E6F40] shrink-0" />
                )}
              </div>
              <div className="text-xs text-[#4A413B]">
                {profile.profession}, {profile.company}
              </div>
              {shouldBlurPhoto && (
                <div className="text-[11px] text-[#8B2635] mt-0.5">{t.biodata.privacyBlurredNote}</div>
              )}
            </div>
          </div>

          {/* Core Biodata Grid */}
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-[#4A413B]">
            <div>
              <strong className="text-[#1F1A17]">{t.biodata.education}:</strong> {profile.education}
            </div>
            {profile.annualIncomeRange && (
              <div>
                <strong className="text-[#1F1A17]">{t.biodata.income}:</strong>{' '}
                {profile.annualIncomeRange}
              </div>
            )}
            <div>
              <strong className="text-[#1F1A17]">{t.biodata.currentCity}:</strong> {profile.city}
            </div>
            <div>
              <strong className="text-[#1F1A17]">{t.biodata.nativePlace}:</strong>{' '}
              {profile.nativePlace || profile.hometown}
            </div>
            <div>
              <strong className="text-[#1F1A17]">{t.biodata.roots}:</strong> {profile.faith} •{' '}
              {profile.subCommunity || profile.community}
            </div>
            {profile.mamakul && (
              <div>
                <strong className="text-[#1F1A17]">{t.biodata.mamakul}:</strong> {profile.mamakul}
              </div>
            )}
            {horoscopeParts && (
              <div>
                <strong className="text-[#1F1A17]">{t.biodata.horoscope}:</strong> {horoscopeParts}
              </div>
            )}
            {profile.manglik && (
              <div>
                <strong className="text-[#1F1A17]">{t.biodata.manglik}:</strong>{' '}
                {t.enums.manglik[profile.manglik]}
              </div>
            )}
            <div>
              <strong className="text-[#1F1A17]">{t.biodata.diet}:</strong>{' '}
              {t.enums.diet[profile.diet]}
            </div>
          </div>

          {/* Family Background */}
          {profile.familyBackground && (
            <div className="pt-3 border-t border-[#E4D9C8] space-y-1 text-xs text-[#4A413B]">
              <div className="font-semibold text-[#8B2635] uppercase tracking-wider text-[11px]">
                {t.biodata.familyDetails}
              </div>
              {profile.familyBackground.fatherOccupation && (
                <div>
                  <strong className="text-[#1F1A17]">{t.biodata.father}:</strong>{' '}
                  {profile.familyBackground.fatherOccupation}
                </div>
              )}
              {profile.familyBackground.motherOccupation && (
                <div>
                  <strong className="text-[#1F1A17]">{t.biodata.mother}:</strong>{' '}
                  {profile.familyBackground.motherOccupation}
                </div>
              )}
              {profile.familyBackground.siblings && (
                <div>
                  <strong className="text-[#1F1A17]">{t.biodata.siblings}:</strong>{' '}
                  {profile.familyBackground.siblings}
                </div>
              )}
              {profile.familyBackground.familyValues && (
                <div>
                  <strong className="text-[#1F1A17]">{t.biodata.familyValues}:</strong>{' '}
                  {t.enums.familyValues[profile.familyBackground.familyValues]}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EB956] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            {t.biodata.whatsappBtn}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#1F1A17] hover:bg-[#342C27] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#74A57F]" /> : <Copy className="w-4 h-4" />}
            {copied ? t.biodata.copiedBtn : t.biodata.copyBtn}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#DFD6C7] text-sm font-semibold text-[#4A413B] cursor-pointer"
          >
            {t.biodata.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
