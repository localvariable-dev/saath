/** Authentication screen supporting OTP login, signup, and instant demo access. */
import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Lock, ArrowRight, HeartHandshake, CheckCircle2 } from 'lucide-react';

interface AuthScreenProps {
  onDemoLogin: () => void;
  onStartOnboarding: (emailOrPhone: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onDemoLogin, onStartOnboarding }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [identifier, setIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your email address or mobile number.');
      return;
    }
    setError('');
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      setError('Enter any 4+ digit code (e.g. 1234) to continue in frontend preview.');
      return;
    }
    setError('');
    if (mode === 'login') {
      onDemoLogin();
    } else {
      onStartOnboarding(identifier.trim());
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col lg:flex-row">
      {/* Left Editorial Brand Panel */}
      <div className="lg:w-1/2 bg-[#2B1D1B] text-[#FAF7F2] p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#8B2635]/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#C69249]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5 text-[#E8C589] mb-10">
            <HeartHandshake className="w-7 h-7" />
            <span className="font-display text-3xl font-semibold tracking-tight text-white">Saath</span>
            <span className="text-xs uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-[#E8C589]/30 text-[#E8C589]">
              Intentional Matrimony
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.1] text-white mb-6">
            Designed for conversations that lead to a{' '}
            <span className="italic text-[#E8C589]">shared life.</span>
          </h1>
          <p className="text-[#D8CEC6] text-base sm:text-lg max-w-xl leading-relaxed mb-10">
            No endless swiping or empty “Hey” messages. Saath pairs verified profiles, family-friendly context, and thoughtful prompts so every introduction starts with real substance.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 max-w-xl">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-[#E8C589] font-medium text-sm mb-1.5">
                <Sparkles className="w-4 h-4" />
                Context-First Interests
              </div>
              <p className="text-xs text-[#CFC3BA] leading-relaxed">
                Respond to a specific value, family story, or photo—never a generic blind swipe.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-[#E8C589] font-medium text-sm mb-1.5">
                <ShieldCheck className="w-4 h-4" />
                Verified & Discreet
              </div>
              <p className="text-xs text-[#CFC3BA] leading-relaxed">
                ID & workplace verification, optional photo blur until mutual interest, and zero dark patterns.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-10 mt-10 border-t border-white/10 flex flex-wrap items-center gap-6 text-xs text-[#BFB3AA]">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#74A57F]" /> Capped daily introductions
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#74A57F]" /> Family-safe profile sharing
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#74A57F]" /> Clear “Your Turn” chat state
          </span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#EAE2D6] shadow-sm p-7 sm:p-9">
          <div className="flex rounded-xl bg-[#F4EFE6] p-1 mb-7">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setOtpSent(false);
                setError('');
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition ${
                mode === 'login' ? 'bg-white text-[#1F1A17] shadow-xs' : 'text-[#6B615A] hover:text-[#1F1A17]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setOtpSent(false);
                setError('');
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition ${
                mode === 'signup' ? 'bg-white text-[#1F1A17] shadow-xs' : 'text-[#6B615A] hover:text-[#1F1A17]'
              }`}
            >
              Create Profile
            </button>
          </div>

          <h2 className="font-display text-3xl font-semibold text-[#1F1A17] mb-1.5">
            {mode === 'login' ? 'Welcome back' : 'Begin your profile'}
          </h2>
          <p className="text-sm text-[#6B615A] mb-6">
            {mode === 'login'
              ? 'Sign in with your verified email or phone number.'
              : 'Takes under 5 minutes. You can preview everything before going live.'}
          </p>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-1.5">
                  Email or Mobile Number
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="aarav.sharma@example.com or +91 98765 43210"
                  className="w-full px-4 py-3 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B2635]/30 focus:border-[#8B2635]"
                />
              </div>

              {error && <p className="text-xs text-[#B42318] font-medium">{error}</p>}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                Continue with Verification Code
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 rounded-xl bg-[#F4EFE6] text-xs text-[#4A413B] flex items-center justify-between">
                <span>
                  Code sent to <strong className="text-[#1F1A17]">{identifier}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-[#8B2635] font-semibold hover:underline"
                >
                  Change
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-1.5">
                  One-Time Code (enter any 4+ digits)
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="e.g. 2026"
                  maxLength={6}
                  className="w-full px-4 py-3 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/50 text-sm tracking-widest font-semibold focus:outline-none focus:ring-2 focus:ring-[#8B2635]/30 focus:border-[#8B2635]"
                />
              </div>

              {error && <p className="text-xs text-[#B42318] font-medium">{error}</p>}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {mode === 'login' ? 'Verify & Sign In' : 'Verify & Start 5-Min Onboarding'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#EAE2D6]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-[#8C8076]">or explore immediately</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onDemoLogin}
              className="w-full py-3 px-4 rounded-xl border border-[#DFD6C7] hover:bg-[#FAF7F2] text-[#1F1A17] font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#8B2635]" />
              Instant Demo: Sign in as Aarav (Verified)
            </button>
            <button
              type="button"
              onClick={() => onStartOnboarding('new.member@saath.example')}
              className="w-full py-2.5 px-4 rounded-xl text-[#6B615A] hover:text-[#1F1A17] hover:bg-[#F4EFE6]/60 font-medium text-xs transition cursor-pointer"
            >
              Preview Full 6-Step Onboarding Flow →
            </button>
          </div>

          <p className="mt-6 text-[11px] text-[#8C8076] flex items-center justify-center gap-1.5 text-center">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            Your phone & email are never shown publicly. Privacy controls included.
          </p>
        </div>
      </div>
    </div>
  );
};
