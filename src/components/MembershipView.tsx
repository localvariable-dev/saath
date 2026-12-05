/** Transparent membership tiers focused on control and precision rather than dark patterns. */
import React from 'react';
import { Check, ShieldCheck, Sliders, Sparkles } from 'lucide-react';
import { UserAccount } from '../types';

interface MembershipViewProps {
  currentTier: UserAccount['membership'];
  onSelectTier: (tier: UserAccount['membership']) => void;
}

const TIERS: {
  name: UserAccount['membership'];
  price: string;
  tagline: string;
  features: string[];
  highlighted?: boolean;
}[] = [
  {
    name: 'Free',
    price: '₹0 / month',
    tagline: 'Everything needed for thoughtful matching.',
    features: [
      '6 curated daily introductions',
      'See everyone who sends you an interest (never blurred)',
      'Unlimited replies in active conversations',
      'ID & Work verification + Discreet privacy mode',
    ],
  },
  {
    name: 'Saath Plus',
    price: '₹1,499 / month',
    tagline: 'Extra control, filters, and daily capacity.',
    highlighted: true,
    features: [
      '15 curated daily introductions',
      'Advanced filters: Community, Mother Tongue, Relocation, Timeline',
      '10 Priority Notes / month to stand out with context',
      'Cancel anytime in 2 clicks—no lock-in or auto-renewal surprises',
    ],
  },
  {
    name: 'Saath Concierge',
    price: '₹4,999 / month',
    tagline: 'Dedicated human relationship advisor for busy families.',
    features: [
      'Everything in Saath Plus',
      'Weekly hand-screened introductions with family coordination',
      'Profile & prompt storytelling review with an advisor',
      'Assisted scheduling for first coffee or family intro calls',
    ],
  },
];

export const MembershipView: React.FC<MembershipViewProps> = ({ currentTier, onSelectTier }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
          <Sliders className="w-3.5 h-3.5" /> Honest Membership
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#1F1A17]">
          Pay for control & filters—never to unlock people who already like you
        </h1>
        <p className="text-sm text-[#6B615A]">
          You can always read every incoming interest and reply for free. Paid plans simply give you sharper filters, higher daily capacity, and optional concierge support.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {TIERS.map((tier) => {
          const isCurrent = currentTier === tier.name;
          return (
            <div
              key={tier.name}
              className={`rounded-3xl p-6 flex flex-col justify-between border ${
                tier.highlighted
                  ? 'bg-[#2B1D1B] text-[#FAF7F2] border-[#2B1D1B] shadow-md'
                  : 'bg-white text-[#1F1A17] border-[#EAE2D6]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-2xl font-semibold">{tier.name}</h2>
                  {tier.highlighted && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#E8C589] text-[#2B1D1B]">
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="text-2xl font-bold mb-1">{tier.price}</div>
                <p
                  className={`text-xs mb-6 ${
                    tier.highlighted ? 'text-[#D8CEC6]' : 'text-[#6B615A]'
                  }`}
                >
                  {tier.tagline}
                </p>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.highlighted ? 'text-[#E8C589]' : 'text-[#2E6F40]'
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
                onClick={() => onSelectTier(tier.name)}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isCurrent
                    ? 'opacity-60 cursor-default bg-[#EAE2D6] text-[#4A413B]'
                    : tier.highlighted
                    ? 'bg-[#E8C589] hover:bg-[#DFB66F] text-[#2B1D1B]'
                    : 'bg-[#8B2635] hover:bg-[#721D2A] text-white'
                }`}
              >
                {isCurrent ? 'Current Plan' : `Switch to ${tier.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE2D6] p-5 flex flex-wrap items-center justify-center gap-6 text-xs text-[#6B615A]">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#2E6F40]" /> Transparent pricing—no hidden fees
        </span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#8B2635]" /> Zero countdown timers or pressure nudges
        </span>
      </div>
    </div>
  );
};
