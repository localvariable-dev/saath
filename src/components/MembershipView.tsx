/** Bilingual membership tiers focused on control and precision rather than dark patterns. */
import React from 'react';
import { Check, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { UserAccount } from '../types';
import { useLocale } from '../i18n/LocaleContext';

interface MembershipViewProps {
  currentTier: UserAccount['membership'];
  onSelectTier: (tier: UserAccount['membership']) => void;
}

const TIER_KEYS: { name: UserAccount['membership']; highlighted?: boolean }[] = [
  { name: 'Free' },
  { name: 'Saath Plus', highlighted: true },
  { name: 'Saath Concierge' },
];

export const MembershipView: React.FC<MembershipViewProps> = ({ currentTier, onSelectTier }) => {
  const { t } = useLocale();

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
          <Sliders className="w-3.5 h-3.5" /> {t.membership.kicker}
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#1F1A17]">{t.membership.title}</h1>
        <p className="text-sm text-[#6B615A]">{t.membership.subtitle}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {TIER_KEYS.map(({ name, highlighted }) => {
          const isCurrent = currentTier === name;
          const copy = t.membership.tiers[name];
          return (
            <div
              key={name}
              className={`rounded-3xl p-6 flex flex-col justify-between border ${
                highlighted
                  ? 'bg-[#2B1D1B] text-[#FAF7F2] border-[#2B1D1B] shadow-md'
                  : 'bg-white text-[#1F1A17] border-[#EAE2D6]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-2xl font-semibold">{t.enums.membership[name]}</h2>
                  {highlighted && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#E8C589] text-[#2B1D1B]">
                      {t.membership.mostPopular}
                    </span>
                  )}
                </div>
                <div className="text-2xl font-bold mb-1">{copy.price}</div>
                <p
                  className={`text-xs mb-6 ${
                    highlighted ? 'text-[#D8CEC6]' : 'text-[#6B615A]'
                  }`}
                >
                  {copy.tagline}
                </p>

                <ul className="space-y-3 mb-8">
                  {copy.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          highlighted ? 'text-[#E8C589]' : 'text-[#2E6F40]'
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => onSelectTier(name)}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isCurrent
                    ? 'opacity-60 cursor-default bg-[#EAE2D6] text-[#4A413B]'
                    : highlighted
                    ? 'bg-[#E8C589] hover:bg-[#DFB66F] text-[#2B1D1B]'
                    : 'bg-[#8B2635] hover:bg-[#721D2A] text-white'
                }`}
              >
                {isCurrent
                  ? t.membership.currentPlan
                  : `${t.membership.switchToPrefix} ${t.enums.membership[name]}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE2D6] p-5 flex flex-wrap items-center justify-center gap-6 text-xs text-[#6B615A]">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#2E6F40]" /> {t.membership.footer1}
        </span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#8B2635]" /> {t.membership.footer2}
        </span>
      </div>
    </div>
  );
};
