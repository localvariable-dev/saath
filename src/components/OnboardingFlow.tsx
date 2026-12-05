/** Six-step progressive onboarding flow with live Prompt Coach and verification. */
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { DietType, ManagedBy, MarriageTimeline, PrivacyMode, Profile, PromptItem } from '../types';
import { INITIAL_USER, PROMPT_BANK } from '../data/mockData';

interface OnboardingFlowProps {
  initialIdentifier: string;
  onComplete: (profile: Profile) => void;
  onCancelToLogin: () => void;
}

const STEPS = [
  'Intent & Manager',
  'Basics & Roots',
  'Lifestyle & Match Note',
  'Guided Prompts',
  'Trust & Privacy',
  'Live Preview',
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialIdentifier,
  onComplete,
  onCancelToLogin,
}) => {
  const [step, setStep] = useState(0);

  const [managedBy, setManagedBy] = useState<ManagedBy>('Self');
  const [timeline, setTimeline] = useState<MarriageTimeline>('Within 1 year');
  const [name, setName] = useState('Aarav Sharma');
  const [age, setAge] = useState(29);
  const [gender, setGender] = useState<'Man' | 'Woman' | 'Non-binary'>('Man');
  const [height, setHeight] = useState('5\'10"');
  const [city, setCity] = useState('Bengaluru');
  const [hometown, setHometown] = useState('Jaipur');
  const [faith, setFaith] = useState('Hindu');
  const [community, setCommunity] = useState('Brahmin');
  const [motherTongue, setMotherTongue] = useState('Hindi');
  const [education, setEducation] = useState('B.Tech, IIT Delhi');
  const [profession, setProfession] = useState('Principal Product Manager');
  const [company, setCompany] = useState('Swiggy');

  const [diet, setDiet] = useState<DietType>('Vegetarian');
  const [habits, setHabits] = useState('Non-smoker • Weekend cyclist');
  const [relocation, setRelocation] = useState<'Open to relocate' | 'Prefer same city' | 'Flexible globally'>('Open to relocate');
  const [matchNote, setMatchNote] = useState(
    'I value equal partnership, warm family ties, and honest communication over formality.'
  );

  const [prompts, setPrompts] = useState<PromptItem[]>([
    {
      id: 'ob-1',
      category: 'Values',
      question: PROMPT_BANK[0].question,
      answer:
        'A steady partnership where we support each other’s ambitions, laugh easily, and keep Sunday mornings unhurried.',
    },
    {
      id: 'ob-2',
      category: 'Lifestyle',
      question: PROMPT_BANK[2].question,
      answer: 'Cooking dinner together on Fridays with good music and taking an evening walk without phones.',
    },
  ]);

  const [verifiedId, setVerifiedId] = useState(true);
  const [verifiedWork, setVerifiedWork] = useState(true);
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('Open to Verified');

  const getPromptFeedback = (answer: string) => {
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    if (words < 8) {
      return {
        tone: 'nudge',
        text: 'Tip: Specific details (a favorite dish, ritual, or weekend habit) get 2x more thoughtful replies.',
      };
    }
    return {
      tone: 'good',
      text: 'Great specificity — gives someone an easy, genuine conversation hook.',
    };
  };

  const buildProfile = (): Profile => ({
    ...INITIAL_USER.profile,
    name: name.trim() || 'New Member',
    age,
    gender,
    height,
    city,
    hometown,
    relocation,
    managedBy,
    timeline,
    faith,
    community,
    motherTongue,
    education,
    profession,
    company,
    diet,
    habits,
    verifiedId,
    verifiedWork,
    privacyMode,
    matchNote: matchNote.trim() || undefined,
    prompts,
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-8 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onCancelToLogin}
            className="text-xs font-semibold text-[#6B615A] hover:text-[#1F1A17] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </button>
          <span className="text-xs text-[#6B615A]">
            Signed in as <strong className="text-[#1F1A17]">{initialIdentifier}</strong>
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-[#EAE2D6] p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
              Step {step + 1} of {STEPS.length} • {STEPS[step]}
            </span>
            <span className="text-xs text-[#6B615A]">{Math.round(((step + 1) / STEPS.length) * 100)}% complete</span>
          </div>
          <div className="w-full h-2 bg-[#F4EFE6] rounded-full overflow-hidden mb-8">
            <div
              className="h-full bg-[#8B2635] transition-all duration-300 rounded-full"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">Who is creating this profile?</h2>
                <p className="text-sm text-[#6B615A]">
                  Transparency about who manages the account builds immediate trust with families and individuals.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {(['Self', 'Parent / Guardian', 'Sibling', 'Close Friend'] as ManagedBy[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setManagedBy(opt)}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                      managedBy === opt
                        ? 'border-[#8B2635] bg-[#8B2635]/5 ring-1 ring-[#8B2635]'
                        : 'border-[#DFD6C7] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="font-semibold text-sm text-[#1F1A17]">{opt}</div>
                    <div className="text-xs text-[#6B615A] mt-0.5">
                      {opt === 'Self'
                        ? 'I will read & reply to introductions myself'
                        : 'Co-managed with family; clearly labeled on profile'}
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
                  Marriage Timeline
                </label>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(
                    ['Within 6 months', 'Within 1 year', '1–2 years', 'Getting to know first'] as MarriageTimeline[]
                  ).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTimeline(t)}
                      className={`py-3 px-4 rounded-xl border text-sm font-medium transition cursor-pointer ${
                        timeline === t
                          ? 'border-[#8B2635] bg-[#8B2635] text-white'
                          : 'border-[#DFD6C7] text-[#1F1A17] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">Basics & Cultural Roots</h2>
                <p className="text-sm text-[#6B615A]">
                  Used for thoughtful matching—never shared outside your privacy settings.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Full Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B615A] mb-1">Height</label>
                    <input
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Identity</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Man' | 'Woman' | 'Non-binary')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
                  >
                    <option value="Man">Man</option>
                    <option value="Woman">Woman</option>
                    <option value="Non-binary">Non-binary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Current City</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Family Hometown</label>
                  <input
                    value={hometown}
                    onChange={(e) => setHometown(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Faith & Community</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={faith}
                      onChange={(e) => setFaith(e.target.value)}
                      placeholder="Faith"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                    <input
                      value={community}
                      onChange={(e) => setCommunity(e.target.value)}
                      placeholder="Community"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Mother Tongue</label>
                  <input
                    value={motherTongue}
                    onChange={(e) => setMotherTongue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Education</label>
                  <input
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Profession</label>
                  <input
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Organization</label>
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">Lifestyle & Match Note</h2>
                <p className="text-sm text-[#6B615A]">
                  Share daily habits and an optional Match Note so important expectations are clear before matching.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
                  Dietary Preference
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Vegetarian', 'Eggetarian', 'Non-Vegetarian', 'Vegan', 'Jain'] as DietType[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDiet(d)}
                      className={`px-4 py-2 rounded-full text-sm font-medium border transition cursor-pointer ${
                        diet === d
                          ? 'bg-[#8B2635] text-white border-[#8B2635]'
                          : 'border-[#DFD6C7] text-[#1F1A17] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Lifestyle & Habits</label>
                  <input
                    value={habits}
                    onChange={(e) => setHabits(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B615A] mb-1">Relocation Openness</label>
                  <select
                    value={relocation}
                    onChange={(e) =>
                      setRelocation(
                        e.target.value as 'Open to relocate' | 'Prefer same city' | 'Flexible globally'
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
                  >
                    <option value="Open to relocate">Open to relocate</option>
                    <option value="Prefer same city">Prefer same city</option>
                    <option value="Flexible globally">Flexible globally</option>
                  </select>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D6]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B2635] mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Match Note (Optional Pre-Match Context)
                </div>
                <p className="text-xs text-[#6B615A] mb-2.5">
                  Share anything important about your family, living plans, health, or values upfront so you don’t have to repeat it in every chat.
                </p>
                <textarea
                  rows={3}
                  value={matchNote}
                  onChange={(e) => setMatchNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">Guided Prompts</h2>
                <p className="text-sm text-[#6B615A]">
                  Prompts replace blank bio boxes and give matches something genuine to respond to. We coach your specificity—we never write for you.
                </p>
              </div>

              {prompts.map((p, idx) => {
                const feedback = getPromptFeedback(p.answer);
                return (
                  <div key={p.id} className="p-4 rounded-2xl border border-[#DFD6C7] bg-[#FAF7F2]/60 space-y-2.5">
                    <select
                      value={p.question}
                      onChange={(e) => {
                        const found = PROMPT_BANK.find((b) => b.question === e.target.value);
                        setPrompts((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  question: e.target.value,
                                  category: found?.category ?? item.category,
                                }
                              : item
                          )
                        );
                      }}
                      className="w-full text-xs font-semibold text-[#8B2635] bg-white border border-[#DFD6C7] rounded-lg px-3 py-2"
                    >
                      {PROMPT_BANK.map((b) => (
                        <option key={b.question} value={b.question}>
                          [{b.category}] {b.question}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      value={p.answer}
                      onChange={(e) =>
                        setPrompts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                        )
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] bg-white text-sm"
                    />
                    <div
                      className={`text-xs flex items-center gap-1.5 ${
                        feedback.tone === 'good' ? 'text-[#2E6F40]' : 'text-[#9A5B13]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      {feedback.text}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-semibold mb-1">Verification & Privacy Controls</h2>
                <p className="text-sm text-[#6B615A]">
                  Safety is built into onboarding—not hidden in settings. Choose how visible your profile is.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVerifiedId(!verifiedId)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    verifiedId ? 'border-[#2E6F40] bg-[#2E6F40]/5' : 'border-[#DFD6C7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#2E6F40]" /> Govt ID & Selfie Check
                    </span>
                    <span className="text-xs font-semibold text-[#2E6F40]">
                      {verifiedId ? 'Verified' : 'Enable'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B615A]">
                    Confirms you’re a real person. Your ID document is never stored after verification.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setVerifiedWork(!verifiedWork)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    verifiedWork ? 'border-[#2E6F40] bg-[#2E6F40]/5' : 'border-[#DFD6C7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#2E6F40]" /> Work / Education Badge
                    </span>
                    <span className="text-xs font-semibold text-[#2E6F40]">
                      {verifiedWork ? 'Verified' : 'Enable'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B615A]">
                    Verified via work email or alumni domain without displaying your email address.
                  </p>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B615A] mb-2">
                  Photo & Discovery Privacy
                </label>
                <div className="space-y-2.5">
                  {(
                    [
                      {
                        mode: 'Open to Verified' as PrivacyMode,
                        desc: 'Recommended: Only ID-verified members matching your criteria can view your full profile.',
                      },
                      {
                        mode: 'Blurred Until Interest' as PrivacyMode,
                        desc: 'Your photos stay softly blurred until you accept an interest or send one.',
                      },
                      {
                        mode: 'Discreet (No Public Search)' as PrivacyMode,
                        desc: 'Hidden from general browsing—only visible to people you personally reach out to.',
                      },
                    ]
                  ).map((item) => (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => setPrivacyMode(item.mode)}
                      className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition cursor-pointer ${
                        privacyMode === item.mode
                          ? 'border-[#8B2635] bg-[#8B2635]/5'
                          : 'border-[#DFD6C7] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <Lock className="w-4 h-4 text-[#8B2635] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#1F1A17]">{item.mode}</div>
                        <div className="text-xs text-[#6B615A]">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#8B2635] text-xs font-semibold uppercase tracking-wider">
                <Eye className="w-4 h-4" /> Live Profile Preview
              </div>
              <h2 className="font-display text-3xl font-semibold">Here is how matches will see you</h2>

              <div className="rounded-2xl border border-[#DFD6C7] bg-[#FAF7F2] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl font-semibold">
                        {name}, {age}
                      </h3>
                      {verifiedId && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#2E6F40]/10 text-[#2E6F40]">
                          <CheckCircle2 className="w-3 h-3" /> ID Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#6B615A]">
                      {profession} at {company} • {city} (Family: {hometown})
                    </p>
                  </div>
                  <span className="text-xs font-medium px-3 py-1 rounded-full bg-white border border-[#DFD6C7]">
                    Managed by: {managedBy}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-[#4A413B]">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">{height}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">
                    {faith} • {community}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">{diet}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">{timeline}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D6]">
                    Privacy: {privacyMode}
                  </span>
                </div>

                {matchNote && (
                  <div className="p-3.5 rounded-xl bg-white border border-[#EAE2D6] text-xs text-[#4A413B]">
                    <strong className="text-[#8B2635]">Match Note:</strong> {matchNote}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {prompts.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl bg-white border border-[#EAE2D6]">
                      <div className="text-[11px] font-semibold text-[#8B2635] uppercase mb-1">{p.question}</div>
                      <div className="text-sm text-[#1F1A17]">{p.answer}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-[#EAE2D6] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6B615A] hover:text-[#1F1A17] disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-6 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onComplete(buildProfile())}
                className="px-6 py-2.5 rounded-xl bg-[#2E6F40] hover:bg-[#235732] text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                Publish & View Today’s Introductions <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
