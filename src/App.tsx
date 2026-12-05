/** Root application shell managing route state, curated discovery, interests, and chat. */
import React, { useState } from 'react';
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
  CURATED_PROFILES,
  INITIAL_CONVERSATIONS,
  INITIAL_INTERESTS,
  INITIAL_USER,
} from './data/mockData';
import { Conversation, InterestItem, Profile, UserAccount } from './types';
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
  const [stage, setStage] = useState<AppStage>('auth');
  const [pendingIdentifier, setPendingIdentifier] = useState('');
  const [activeTab, setActiveTab] = useState<NavTab>('discover');

  const [account, setAccount] = useState<UserAccount>(INITIAL_USER);
  const [interests, setInterests] = useState<InterestItem[]>(INITIAL_INTERESTS);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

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
      timestamp: 'Just now',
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
    showToast(`Interest sent to ${profile.name.split(' ')[0]}!`);
  };

  const handleAcceptInterest = (interest: InterestItem) => {
    setInterests((prev) =>
      prev.map((i) => (i.id === interest.id ? { ...i, status: 'accepted' } : i))
    );
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      profile: interest.profile,
      turn: 'yours',
      lastActive: 'Just now',
      anchoredContext: interest.anchoredTarget,
      weMetStatus: 'not_yet',
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          text: `You accepted ${interest.profile.name.split(' ')[0]}’s interest.`,
          timestamp: 'Just now',
        },
        {
          id: `msg-${Date.now()}`,
          sender: 'them',
          text: interest.note || 'Thank you for connecting! Looking forward to getting to know you.',
          timestamp: 'Just now',
          anchoredTo: interest.anchoredTarget,
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveTab('chat');
    showToast(`Connected with ${interest.profile.name.split(' ')[0]}!`);
  };

  const handleDeclineInterest = (interestId: string) => {
    setInterests((prev) =>
      prev.map((i) => (i.id === interestId ? { ...i, status: 'declined' } : i))
    );
    showToast('Polite decline sent.');
  };

  const handleSendMessage = (
    convId: string,
    text: string,
    meetingProposal?: Conversation['messages'][0]['meetingProposal']
  ) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              turn: 'theirs',
              lastActive: 'Just now',
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: 'Just now',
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
    showToast('Thank you for sharing your outcome.');
  };

  const handleCloseConversation = (convId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    showToast('Conversation closed respectfully.');
  };

  const handleReportConversation = (conv: Conversation) => {
    setConversations((prev) => prev.filter((c) => c.id !== conv.id));
    showToast(`Reported & blocked ${conv.profile.name}. Safety team notified.`);
  };

  if (stage === 'auth') {
    return (
      <AuthScreen
        onDemoLogin={() => {
          setAccount(INITIAL_USER);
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
          showToast('Welcome to Saath! Your profile is live.');
        }}
        onCancelToLogin={() => setStage('auth')}
      />
    );
  }

  const pendingReceivedCount = interests.filter(
    (i) => i.direction === 'received' && i.status === 'pending'
  ).length;
  const yourTurnCount = conversations.filter((c) => c.turn === 'yours').length;
  const shortlistedProfiles = CURATED_PROFILES.filter((p) => shortlistedIds.includes(p.id));

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
    {
      id: 'interests',
      label: 'Interests',
      icon: <Heart className="w-4 h-4" />,
      badge: pendingReceivedCount,
    },
    {
      id: 'chat',
      label: 'Chats',
      icon: <MessageCircle className="w-4 h-4" />,
      badge: yourTurnCount,
    },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'membership', label: 'Membership', icon: <Crown className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#EAE2D6]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className="flex items-center gap-2 text-[#8B2635] cursor-pointer"
          >
            <HeartHandshake className="w-6 h-6" />
            <span className="font-display text-2xl font-semibold text-[#1F1A17]">Saath</span>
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

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs font-medium text-[#6B615A]">
              {account.profile.name.split(' ')[0]} ({account.membership})
            </span>
            <button
              type="button"
              onClick={() => setStage('auth')}
              title="Sign out"
              className="p-2 rounded-xl border border-[#EAE2D6] text-[#6B615A] hover:text-[#1F1A17] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 md:pb-10">
        {activeTab === 'discover' && (
          <DiscoverView
            profiles={CURATED_PROFILES}
            dailyRemaining={account.dailyIntrosRemaining}
            priorityRemaining={account.priorityNotesRemaining}
            shortlistedIds={shortlistedIds}
            onToggleShortlist={handleToggleShortlist}
            onSendInterest={handleSendInterest}
            onReportProfile={(p) => showToast(`Reported ${p.name}. Thank you for keeping Saath safe.`)}
          />
        )}

        {activeTab === 'interests' && (
          <InterestsView
            interests={interests}
            shortlistedProfiles={shortlistedProfiles}
            onAcceptInterest={handleAcceptInterest}
            onDeclineInterest={handleDeclineInterest}
            onGoToDiscover={() => setActiveTab('discover')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            conversations={conversations}
            onSendMessage={handleSendMessage}
            onUpdateWeMet={handleUpdateWeMet}
            onCloseConversation={handleCloseConversation}
            onReportConversation={handleReportConversation}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView account={account} onUpdateAccount={setAccount} />
        )}

        {activeTab === 'membership' && (
          <MembershipView
            currentTier={account.membership}
            onSelectTier={(tier) => {
              setAccount((prev) => ({
                ...prev,
                membership: tier,
                dailyIntrosRemaining: tier === 'Free' ? 6 : 15,
                priorityNotesRemaining: tier === 'Free' ? 2 : 10,
              }));
              showToast(`Switched to ${tier} plan.`);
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
