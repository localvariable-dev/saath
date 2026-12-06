/** Bilingual membership tiers with Monthly/Quarterly toggle, Razorpay checkout flow, and Concierge Desk. */
import React, { useState } from 'react';
import { Check, Lock, ShieldCheck, Sliders, Sparkles, X } from 'lucide-react';
import { MembershipTierName } from '../types';
import { useLocale } from '../i18n/LocaleContext';

interface MembershipViewProps {
  currentTier: MembershipTierName;
  currentCycle?: 'monthly' | 'quarterly';
  onCheckoutTier: (
    tier: MembershipTierName,
    cycle: 'monthly' | 'quarterly'
  ) => Promise<{ orderId?: string; amountInr: number } | void>;
  onConfirmPayment: (
    tier: MembershipTierName,
    cycle: 'monthly' | 'quarterly',
    orderId?: string
  ) => Promise<void>;
  onRequestConcierge?: (
    requestType: 'PROFILE_REVIEW' | 'ASSISTED_SCHEDULING',
    note: string
  ) => Promise<void>;
}

const TIER_KEYS: { name: MembershipTierName; highlighted?: boolean }[] = [
  { name: 'Free' },
  { name: 'Saath Starter' },
  { name: 'Saath Plus', highlighted: true },
  { name: 'Saath Concierge' },
];

export const MembershipView: React.FC<MembershipViewProps> = ({
  currentTier,
  currentCycle = 'monthly',
  onCheckoutTier,
  onConfirmPayment,
  onRequestConcierge,
}) => {
  const { t } = useLocale();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly'>(currentCycle);
  const [pendingCheckout, setPendingCheckout] = useState<{
    tier: MembershipTierName;
    cycle: 'monthly' | 'quarterly';
    orderId?: string;
    amountInr: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const [conciergeType, setConciergeType] = useState<'PROFILE_REVIEW' | 'ASSISTED_SCHEDULING'>(
    'PROFILE_REVIEW'
  );
  const [conciergeNote, setConciergeNote] = useState('');

  const handleStartCheckout = async (tier: MembershipTierName) => {
    setBusy(true);
    try {
      const res = await onCheckoutTier(tier, billingCycle);
      if (tier === 'Free') {
        await onConfirmPayment(tier, billingCycle);
        return;
      }
      setPendingCheckout({
        tier,
        cycle: billingCycle,
        orderId: res?.orderId,
        amountInr: res?.amountInr ?? 0,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCompletePayment = async () => {
    if (!pendingCheckout) return;
    setBusy(true);
    try {
      await onConfirmPayment(pendingCheckout.tier, pendingCheckout.cycle, pendingCheckout.orderId);
      setPendingCheckout(null);
    } finally {
      setBusy(false);
    }
  };

  const handleConciergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conciergeNote.trim() || !onRequestConcierge) return;
    setBusy(true);
    try {
      await onRequestConcierge(conciergeType, conciergeNote.trim());
      setConciergeNote('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
          <Sliders className="w-3.5 h-3.5" /> {t.membership.kicker}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17]">
          {t.membership.title}
        </h1>
        <p className="text-sm text-[#6B615A]">{t.membership.subtitle}</p>

        {/* Monthly vs Quarterly Billing Toggle */}
        <div className="pt-2 inline-flex items-center p-1 rounded-2xl bg-[#F4EFE6] border border-[#DFD6C7]">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-white text-[#1F1A17] shadow-xs'
                : 'text-[#6B615A] hover:text-[#1F1A17]'
            }`}
          >
            {t.membership.billingMonthly}
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('quarterly')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              billingCycle === 'quarterly'
                ? 'bg-[#8B2635] text-white shadow-xs'
                : 'text-[#6B615A] hover:text-[#1F1A17]'
            }`}
          >
            {t.membership.billingQuarterly}
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {TIER_KEYS.map(({ name, highlighted }) => {
          const isCurrent = currentTier === name;
          const copy = t.membership.tiers[name];
          const price = billingCycle === 'quarterly' ? copy.quarterlyPrice : copy.monthlyPrice;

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
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#E8C589] text-[#2B1D1B] shrink-0">
                      {t.membership.mostPopular}
                    </span>
                  )}
                </div>
                <div className="text-xl font-bold mb-1">{price}</div>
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
                disabled={isCurrent || busy}
                onClick={() => handleStartCheckout(name)}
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

      {/* Saath Concierge Desk (visible when active on Concierge) */}
      {currentTier === 'Saath Concierge' && onRequestConcierge && (
        <form
          onSubmit={handleConciergeSubmit}
          className="bg-white rounded-3xl border border-[#DFD6C7] p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
            <Sparkles className="w-4 h-4" /> {t.membership.conciergeSectionTitle}
          </div>
          <p className="text-sm text-[#6B615A]">{t.membership.conciergeSectionDesc}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConciergeType('PROFILE_REVIEW')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                conciergeType === 'PROFILE_REVIEW'
                  ? 'bg-[#8B2635] text-white border-[#8B2635]'
                  : 'border-[#DFD6C7] text-[#1F1A17]'
              }`}
            >
              {t.membership.conciergeTypeReview}
            </button>
            <button
              type="button"
              onClick={() => setConciergeType('ASSISTED_SCHEDULING')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                conciergeType === 'ASSISTED_SCHEDULING'
                  ? 'bg-[#8B2635] text-white border-[#8B2635]'
                  : 'border-[#DFD6C7] text-[#1F1A17]'
              }`}
            >
              {t.membership.conciergeTypeSchedule}
            </button>
          </div>
          <textarea
            rows={2}
            value={conciergeNote}
            onChange={(e) => setConciergeNote(e.target.value)}
            placeholder={t.membership.conciergeNotePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
          />
          <button
            type="submit"
            disabled={busy || !conciergeNote.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#1F1A17] hover:bg-[#342C27] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {t.membership.conciergeSubmitBtn}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#EAE2D6] p-5 flex flex-wrap items-center justify-center gap-6 text-xs text-[#6B615A]">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#2E6F40]" /> {t.membership.footer1}
        </span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#8B2635]" /> {t.membership.footer2}
        </span>
      </div>

      {/* Transparent Razorpay Checkout Confirmation Modal */}
      {pendingCheckout && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#EAE2D6] p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">
                  {t.membership.checkoutTitle}
                </h3>
                <p className="text-xs text-[#6B615A] mt-0.5">{t.membership.checkoutDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setPendingCheckout(null)}
                aria-label={t.membership.cancelBtn}
                className="p-1.5 rounded-lg hover:bg-[#F4EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6] space-y-1.5 text-sm">
              <div className="flex justify-between font-semibold text-[#1F1A17]">
                <span>{t.enums.membership[pendingCheckout.tier]}</span>
                <span>
                  {pendingCheckout.cycle === 'quarterly'
                    ? t.membership.tiers[pendingCheckout.tier].quarterlyPrice
                    : t.membership.tiers[pendingCheckout.tier].monthlyPrice}
                </span>
              </div>
              {pendingCheckout.orderId && (
                <div className="text-[11px] text-[#6B615A] flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Order ID: {pendingCheckout.orderId}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingCheckout(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B615A] hover:bg-[#F4EFE6] cursor-pointer"
              >
                {t.membership.cancelBtn}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleCompletePayment}
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {t.membership.confirmPayBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
