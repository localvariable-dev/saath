/** Root application shell managing bilingual state, routes, curated discovery, interests, and chat. */
import React, { useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Heart,
  HeartHandshake,
  LogOut,
  MessageCircle,
  User,
} from 'lucide-react';
import {
  getCuratedProfiles,
  getInitialConversations,
  getInitialInterests,
  getInitialUser,
  localizeConversation,
  localizeInterest,
  localizeProfile,
} from './data/mockData';
import { scoreAndRankProfiles } from './utils/matching';
import { Conversation, InterestItem, Profile, UserAccount } from './types';
import { useLocale } from './i18n/LocaleContext';
import { LanguageToggle } from './components/LanguageToggle';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { DiscoverView } from './components/DiscoverView';
import { InterestsView } from './components/InterestsView';
import { ChatView } from './components/ChatView';
import { ProfileView } from './components/ProfileView';
import { MembershipView } from './components/MembershipView';

type AppStage = 'auth' | 'onboarding' | 'app';
type NavTab = 'discover' | 'interests' | 'chat' | 'profile' | 'membership';

export function App() {
  const { locale, t } = useLocale();

  const [stage, setStage] = useState<AppStage>('auth');
  const [pendingIdentifier, setPendingIdentifier] = useState('');
  const [activeTab, setActiveTab] = useState<NavTab>('discover');

  const [account, setAccount] = useState<UserAccount>(() => getInitialUser(locale));
  const [interests, setInterests] = useState<InterestItem[]>(() => getInitialInterests(locale));
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    getInitialConversations(locale)
  );
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const localizedProfiles = useMemo(() => getCuratedProfiles(locale), [locale]);
  const localizedAccount = useMemo<UserAccount>(
    () => ({
      ...account,
      profile: localizeProfile(account.profile, locale),
    }),
    [account, locale]
  );
  const localizedInterests = useMemo(
    () => interests.map((item) => localizeInterest(item, locale)),
    [interests, locale]
  );
  const localizedConversations = useMemo(
    () => conversations.map((conv) => localizeConversation(conv, locale)),
    [conversations, locale]
  );

  const handleToggleShortlist = (profileId: string) => {
    setShortlistedIds((prev) =>
      prev.includes(profileId) ? prev.filter((id) => id !== profileId) : [...prev, profileId]
    );
  };

  const handleSendInterest = (
    profile: Profile,
    anchoredTarget: string,
    note: string,
    isPriority: boolean
  ) => {
    const newInterest: InterestItem = {
      id: `sent-${Date.now()}`,
      profile,
      direction: 'sent',
      anchoredTarget,
      note,
      timestamp: locale === 'mr' ? 'आत्ताच' : 'Just now',
      status: 'pending',
      isPriority,
    };
    setInterests((prev) => [newInterest, ...prev]);
    setAccount((prev) => ({
      ...prev,
      dailyIntrosRemaining: Math.max(0, prev.dailyIntrosRemaining - 1),
      priorityNotesRemaining: isPriority
        ? Math.max(0, prev.priorityNotesRemaining - 1)
        : prev.priorityNotesRemaining,
    }));
    showToast(`${t.toasts.interestSentPrefix} ${profile.name.split(' ')[0]}!`);
  };

  const handleAcceptInterest = (interest: InterestItem) => {
    setInterests((prev) =>
      prev.map((i) => (i.id === interest.id ? { ...i, status: 'accepted' } : i))
    );
    const firstName = interest.profile.name.split(' ')[0];
    const nowLabel = locale === 'mr' ? 'आत्ताच' : 'Just now';
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      profile: interest.profile,
      turn: 'yours',
      lastActive: nowLabel,
      anchoredContext: interest.anchoredTarget,
      weMetStatus: 'not_yet',
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          text: `${t.systemMessages.acceptedInterestPrefix} ${firstName}${t.systemMessages.acceptedInterestSuffix}`,
          timestamp: nowLabel,
        },
        {
          id: `msg-${Date.now()}`,
          sender: 'them',
          text: interest.note || t.systemMessages.defaultAcceptGreeting,
          timestamp: nowLabel,
          anchoredTo: interest.anchoredTarget,
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveTab('chat');
    showToast(`${t.toasts.connectedPrefix} ${firstName}!`);
  };

  const handleDeclineInterest = (interestId: string) => {
    setInterests((prev) =>
      prev.map((i) => (i.id === interestId ? { ...i, status: 'declined' } : i))
    );
    showToast(t.toasts.politeDeclineSent);
  };

  const handleSendMessage = (
    convId: string,
    text: string,
    meetingProposal?: Conversation['messages'][0]['meetingProposal']
  ) => {
    const nowLabel = locale === 'mr' ? 'आत्ताच' : 'Just now';
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              turn: 'theirs',
              lastActive: nowLabel,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: nowLabel,
                  meetingProposal,
                },
              ],
            }
          : c
      )
    );
  };

  const handleUpdateWeMet = (convId: string, status: 'met_positive' | 'met_no_spark') => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, weMetStatus: status } : c))
    );
    showToast(t.toasts.outcomeSaved);
  };

  const handleCloseConversation = (convId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    showToast(t.toasts.chatClosed);
  };

  const handleReportConversation = (conv: Conversation) => {
    setConversations((prev) => prev.filter((c) => c.id !== conv.id));
    showToast(`${t.toasts.reportedBlockedPrefix} ${conv.profile.name}. ${t.toasts.reportedBlockedSuffix}`);
  };

  if (stage === 'auth') {
    return (
      <AuthScreen
        onDemoLogin={() => {
          setAccount(getInitialUser(locale));
          setInterests(getInitialInterests(locale));
          setConversations(getInitialConversations(locale));
          setStage('app');
        }}
        onStartOnboarding={(identifier) => {
          setPendingIdentifier(identifier);
          setStage('onboarding');
        }}
      />
    );
  }

  if (stage === 'onboarding') {
    return (
      <OnboardingFlow
        initialIdentifier={pendingIdentifier}
        onComplete={(profile) => {
          setAccount((prev) => ({
            ...prev,
            emailOrPhone: pendingIdentifier || prev.emailOrPhone,
            profile,
          }));
          setStage('app');
          setActiveTab('discover');
          showToast(t.toasts.welcomeLive);
        }}
        onCancelToLogin={() => setStage('auth')}
      />
    );
  }

  const pendingReceivedCount = localizedInterests.filter(
    (i) => i.direction === 'received' && i.status === 'pending'
  ).length;
  const yourTurnCount = localizedConversations.filter((c) => c.turn === 'yours').length;
  const shortlistedProfiles = localizedProfiles.filter((p) => shortlistedIds.includes(p.id));

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'discover', label: t.nav.discover, icon: <Compass className="w-4 h-4" /> },
    {
      id: 'interests',
      label: t.nav.interests,
      icon: <Heart className="w-4 h-4" />,
      badge: pendingReceivedCount,
    },
    {
      id: 'chat',
      label: t.nav.chat,
      icon: <MessageCircle className="w-4 h-4" />,
      badge: yourTurnCount,
    },
    { id: 'profile', label: t.nav.profile, icon: <User className="w-4 h-4" /> },
    { id: 'membership', label: t.nav.membership, icon: <Crown className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col overflow-x-hidden w-full">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#EAE2D6]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className="flex items-center gap-2 text-[#8B2635] cursor-pointer shrink-0"
          >
            <HeartHandshake className="w-6 h-6" />
            <span className="font-display text-2xl font-semibold text-[#1F1A17]">
              {t.brand.name}
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#8B2635]/10 text-[#8B2635]'
                    : 'text-[#6B615A] hover:text-[#1F1A17] hover:bg-[#FAF7F2]'
                }`}
              >
                {item.icon}
                {item.label}
                {item.badge ? (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8B2635] text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageToggle variant="light" />
            <span className="hidden lg:inline-block text-xs font-medium text-[#6B615A]">
              {localizedAccount.profile.name.split(' ')[0]} (
              {t.enums.membership[localizedAccount.membership]})
            </span>
            <button
              type="button"
              onClick={() => setStage('auth')}
              title={t.nav.signOut}
              aria-label={t.nav.signOut}
              className="p-2 rounded-xl border border-[#EAE2D6] text-[#6B615A] hover:text-[#1F1A17] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 min-w-0 w-full pb-20 md:pb-10">
        {activeTab === 'discover' && (
          <DiscoverView
            profiles={scoreAndRankProfiles(
              localizedProfiles,
              localizedAccount.profile,
              localizedAccount.preferences,
              locale
            )}
            viewerProfile={localizedAccount.profile}
            dailyRemaining={localizedAccount.dailyIntrosRemaining}
            priorityRemaining={localizedAccount.priorityNotesRemaining}
            shortlistedIds={shortlistedIds}
            onToggleShortlist={handleToggleShortlist}
            onSendInterest={handleSendInterest}
            onReportProfile={(p) =>
              showToast(
                `${t.toasts.reportedProfilePrefix} ${p.name}. ${t.toasts.reportedProfileSuffix}`
              )
            }
          />
        )}

        {activeTab === 'interests' && (
          <InterestsView
            interests={localizedInterests}
            shortlistedProfiles={shortlistedProfiles}
            onAcceptInterest={handleAcceptInterest}
            onDeclineInterest={handleDeclineInterest}
            onGoToDiscover={() => setActiveTab('discover')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            conversations={localizedConversations}
            onSendMessage={handleSendMessage}
            onUpdateWeMet={handleUpdateWeMet}
            onCloseConversation={handleCloseConversation}
            onReportConversation={handleReportConversation}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView account={localizedAccount} onUpdateAccount={setAccount} />
        )}

        {activeTab === 'membership' && (
          <MembershipView
            currentTier={localizedAccount.membership}
            onSelectTier={(tier) => {
              setAccount((prev) => ({
                ...prev,
                membership: tier,
                dailyIntrosRemaining: tier === 'Free' ? 6 : 15,
                priorityNotesRemaining: tier === 'Free' ? 2 : 10,
              }));
              showToast(
                `${t.toasts.switchedPlanPrefix} ${t.enums.membership[tier]} ${t.toasts.switchedPlanSuffix}`.trim()
              );
            }}
          />
        )}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#EAE2D6] flex justify-around py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold cursor-pointer ${
              activeTab === item.id ? 'text-[#8B2635]' : 'text-[#6B615A]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute -top-0.5 right-1 w-4 h-4 rounded-full bg-[#8B2635] text-white text-[9px] flex items-center justify-center">
                {item.badge}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-[#1F1A17] text-white text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
