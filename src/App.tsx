/** Root application shell managing bilingual state, live backend + offline persistence, Capacitor Android back button, and chat. */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import {
  Bell,
  Compass,
  Crown,
  Heart,
  HeartHandshake,
  LogOut,
  MessageCircle,
  User,
} from 'lucide-react';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
} from './utils/notifications';
import {
  getCuratedProfiles,
  getInitialConversations,
  getInitialInterests,
  getInitialUser,
  localizeConversation,
  localizeInterest,
  localizeProfile,
} from './data/mockData';
import { Conversation, InterestItem, Profile, UserAccount } from './types';
import { useLocale } from './i18n/LocaleContext';
import { clearAuthTokens, getStoredAccessToken, saathApi } from './api/client';
import {
  mapBackendConversation,
  mapBackendInterest,
  mapBackendMessage,
  mapBackendPreferences,
  mapBackendProfile,
  mapMembershipToApiTier,
  mapTierToMembership,
  serializePreferencesForBackend,
  serializeProfileForBackend,
} from './api/mappers';
import { scoreAndRankProfiles } from './utils/matching';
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

const DEMO_STORAGE_KEY = 'saath_demo_state_v1';

export function App() {
  const { locale, t } = useLocale();

  const [stage, setStage] = useState<AppStage>('auth');
  const [backendMode, setBackendMode] = useState<'demo' | 'api'>('demo');
  const [viewerUserId, setViewerUserId] = useState<string>('');
  const [pendingIdentifier, setPendingIdentifier] = useState('');
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [interestsTab, setInterestsTab] = useState<'received' | 'sent' | 'shortlisted'>('received');
  const [chatMobileThread, setChatMobileThread] = useState(false);
  const [showNotifBanner, setShowNotifBanner] = useState(false);

  useEffect(() => {
    if (stage !== 'app') return;
    if (localStorage.getItem('saath_notif_prompt_dismissed') === '1') return;
    void getNotificationPermissionStatus().then((status) => {
      if (status === 'prompt') setShowNotifBanner(true);
    });
  }, [stage]);

  const [account, setAccount] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.account) return parsed.account;
      }
    } catch {
      // ignore
    }
    return getInitialUser(locale);
  });
  const [apiProfiles, setApiProfiles] = useState<Profile[] | null>(null);
  const [interests, setInterests] = useState<InterestItem[]>(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.interests)) return parsed.interests;
      }
    } catch {
      // ignore
    }
    return getInitialInterests(locale);
  });
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.conversations)) return parsed.conversations;
      }
    } catch {
      // ignore
    }
    return getInitialConversations(locale);
  });
  const [shortlistedIds, setShortlistedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.shortlistedIds)) return parsed.shortlistedIds;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  // Persist demo/offline state locally so mobile app restarts preserve progress
  useEffect(() => {
    if (backendMode !== 'demo') return;
    try {
      localStorage.setItem(
        DEMO_STORAGE_KEY,
        JSON.stringify({ account, interests, conversations, shortlistedIds })
      );
    } catch {
      // ignore
    }
  }, [backendMode, account, interests, conversations, shortlistedIds]);

  // Hydrate full app state when connected to live Fastify backend
  const hydrateFromBackend = useCallback(async () => {
    try {
      const [meRes, discoverRes, interestsRes, convRes] = await Promise.all([
        saathApi.getMe(),
        saathApi.getDiscover(),
        saathApi.getInterests(),
        saathApi.getConversations(),
      ]);

      const rawMe = meRes.user ?? meRes;
      const uid = rawMe.id;
      setViewerUserId(uid);

      const mappedProfile = rawMe.profile
        ? mapBackendProfile(rawMe.profile, locale)
        : getInitialUser(locale).profile;
      const mappedPrefs = rawMe.preferences
        ? mapBackendPreferences(rawMe.preferences)
        : getInitialUser(locale).preferences;

      const statusRes = await saathApi.getMembershipStatus().catch(() => null);

      setAccount({
        emailOrPhone: rawMe.emailOrPhone,
        profile: mappedProfile,
        preferences: mappedPrefs,
        membership: mapTierToMembership(statusRes?.tier ?? rawMe.subscription?.tier),
        billingCycle:
          (statusRes?.billingCycle ?? rawMe.subscription?.billingCycle) === 'QUARTERLY'
            ? 'quarterly'
            : 'monthly',
        dailyIntrosRemaining:
          statusRes?.quotas?.dailyIntrosRemaining ?? discoverRes.quotas?.dailyIntrosRemaining ?? 6,
        priorityNotesRemaining:
          statusRes?.quotas?.priorityNotesRemaining ?? discoverRes.quotas?.priorityNotesRemaining ?? 1,
        shortlistedByCount: statusRes?.shortlistedByCount ?? 0,
      });

      const mappedCandidates = (discoverRes.profiles || []).map((p) =>
        mapBackendProfile(p, locale)
      );
      setApiProfiles(mappedCandidates);

      const sl = (discoverRes.profiles || [])
        .filter((p: unknown) => Boolean((p as { isShortlisted?: boolean }).isShortlisted))
        .map((p: unknown) => {
          const item = p as { userId?: string; id: string };
          return item.userId || item.id;
        });
      setShortlistedIds(sl);

      const received = (interestsRes.received || []).map((i) =>
        mapBackendInterest(i, 'received', locale)
      );
      const sent = (interestsRes.sent || []).map((i) =>
        mapBackendInterest(i, 'sent', locale)
      );
      setInterests([...received, ...sent]);

      const convs = (convRes.conversations || []).map((c) =>
        mapBackendConversation(c, uid, locale)
      );
      setConversations(convs);
    } catch {
      // Fall back to demo mode seamlessly if backend session fails
      setBackendMode('demo');
      setApiProfiles(null);
    }
  }, [locale]);

  useEffect(() => {
    if (backendMode === 'api' && stage === 'app') {
      hydrateFromBackend();
      saathApi.updateLocale(locale).catch(() => {});
    }
  }, [backendMode, stage, locale, hydrateFromBackend]);

  // WebSocket real-time chat sync when using live backend
  useEffect(() => {
    if (backendMode !== 'api' || stage !== 'app') return;
    const token = getStoredAccessToken();
    if (!token) return;

    const ws = saathApi.connectChatSocket(token, (ev) => {
      if (ev.event === 'message:new') {
        const p = ev.payload as { conversationId: string; message: unknown; lastTurnUserId: string };
        const mappedMsg = mapBackendMessage(p.message, viewerUserId);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === p.conversationId
              ? {
                  ...c,
                  turn: p.lastTurnUserId === viewerUserId ? 'theirs' : 'yours',
                  lastActive: mappedMsg.timestamp,
                  messages: c.messages.some((m) => m.id === mappedMsg.id)
                    ? c.messages
                    : [...c.messages, mappedMsg],
                }
              : c
          )
        );
      } else if (ev.event === 'conversation:closed') {
        const p = ev.payload as { conversationId: string };
        setConversations((prev) => prev.filter((c) => c.id !== p.conversationId));
      }
    });

    return () => {
      ws.close();
    };
  }, [backendMode, stage, viewerUserId]);

  // Android hardware back button handling
  useEffect(() => {
    let removeListener: (() => void) | undefined;
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (stage !== 'app') {
        if (stage === 'onboarding') {
          setStage('auth');
          return;
        }
        if (!canGoBack) {
          CapApp.exitApp();
        }
        return;
      }

      if (activeTab === 'chat' && chatMobileThread) {
        setChatMobileThread(false);
        return;
      }
      if (activeTab !== 'discover') {
        setActiveTab('discover');
        return;
      }
      CapApp.exitApp();
    })
      .then((handle) => {
        removeListener = () => {
          handle.remove();
        };
      })
      .catch(() => {
        // Not running in native Capacitor shell
      });

    return () => {
      removeListener?.();
    };
  }, [stage, activeTab, chatMobileThread]);

  const localizedProfiles = useMemo(
    () => (apiProfiles ? apiProfiles : getCuratedProfiles(locale)),
    [apiProfiles, locale]
  );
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
    if (backendMode === 'api') {
      saathApi.toggleShortlist(profileId).catch(() => {});
    }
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
    if (backendMode === 'api') {
      saathApi
        .sendInterest({
          receiverUserId: profile.userId || profile.id,
          anchoredTarget,
          note,
          isPriority,
        })
        .catch(() => {});
    }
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
    if (backendMode === 'api') {
      saathApi
        .respondInterest(interest.id, 'accept')
        .then(() => hydrateFromBackend())
        .catch(() => {});
    }
    showToast(`${t.toasts.connectedPrefix} ${firstName}!`);
  };

  const handleDeclineInterest = (interestId: string, reason?: string) => {
    setInterests((prev) =>
      prev.map((i) => (i.id === interestId ? { ...i, status: 'declined' } : i))
    );
    if (backendMode === 'api') {
      saathApi.respondInterest(interestId, 'decline', reason).catch(() => {});
    }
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
    if (backendMode === 'api') {
      const apiProposal = meetingProposal
        ? {
            type: (meetingProposal.type === 'Video Call'
              ? 'VIDEO_CALL'
              : meetingProposal.type === 'Family Intro'
              ? 'FAMILY_INTRO'
              : 'COFFEE') as 'COFFEE' | 'VIDEO_CALL' | 'FAMILY_INTRO',
            dateLabel: meetingProposal.date,
            location: meetingProposal.location,
          }
        : undefined;
      saathApi
        .sendMessage(convId, { text, bypassSafetyNudge: true, meetingProposal: apiProposal })
        .catch(() => {});
    }
  };

  const handleRespondMeeting = (
    convId: string,
    messageId: string,
    status: 'accepted' | 'declined'
  ) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId && m.meetingProposal
                  ? { ...m, meetingProposal: { ...m.meetingProposal, status } }
                  : m
              ),
            }
          : c
      )
    );
    if (backendMode === 'api') {
      saathApi
        .respondMeeting(convId, messageId, status === 'accepted' ? 'ACCEPTED' : 'DECLINED')
        .catch(() => {});
    }
    showToast(status === 'accepted' ? t.chat.proposalAccepted : t.chat.proposalDeclined);
  };

  const handleUpdateWeMet = (convId: string, status: 'met_positive' | 'met_no_spark') => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, weMetStatus: status } : c))
    );
    if (backendMode === 'api') {
      saathApi
        .updateWeMet(convId, status === 'met_positive' ? 'MET_POSITIVE' : 'MET_NO_SPARK')
        .catch(() => {});
    }
    showToast(t.toasts.outcomeSaved);
  };

  const handleCloseConversation = (convId: string, reason: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    setChatMobileThread(false);
    if (backendMode === 'api') {
      saathApi.closeConversation(convId, reason).catch(() => {});
    }
    showToast(t.toasts.chatClosed);
  };

  const handleReportConversation = (conv: Conversation, reason: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== conv.id));
    setChatMobileThread(false);
    if (backendMode === 'api') {
      saathApi
        .reportUser({ reportedUserId: conv.profile.userId || conv.profile.id, reason })
        .catch(() => {});
    }
    showToast(`${t.toasts.reportedBlockedPrefix} ${conv.profile.name}. ${t.toasts.reportedBlockedSuffix}`);
  };

  if (stage === 'auth') {
    return (
      <AuthScreen
        onDemoLogin={() => {
          setBackendMode('demo');
          setApiProfiles(null);
          setAccount(getInitialUser(locale));
          setInterests(getInitialInterests(locale));
          setConversations(getInitialConversations(locale));
          setStage('app');
        }}
        onApiLogin={() => {
          setBackendMode('api');
          setStage('app');
        }}
        onStartOnboarding={(identifier, isApiSession) => {
          setBackendMode(isApiSession ? 'api' : 'demo');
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
        onComplete={(profile, lookingFor) => {
          const nextPrefs = { ...account.preferences, lookingFor };
          setAccount((prev) => ({
            ...prev,
            emailOrPhone: pendingIdentifier || prev.emailOrPhone,
            profile,
            preferences: nextPrefs,
          }));
          if (backendMode === 'api') {
            Promise.all([
              saathApi.updateMe(serializeProfileForBackend(profile)),
              saathApi.updatePreferences(serializePreferencesForBackend(nextPrefs)),
            ]).catch(() => {});
          }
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
              onClick={() => {
                clearAuthTokens();
                setBackendMode('demo');
                setApiProfiles(null);
                setStage('auth');
              }}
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
        {showNotifBanner && (
          <div className="max-w-6xl mx-auto px-4 pt-4">
            <div className="bg-[#FAF7F2] border border-[#E4D9C8] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Bell className="w-4 h-4 text-[#8B2635] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#1F1A17]">
                    {t.profile.notificationsBannerTitle}
                  </p>
                  <p className="text-xs text-[#6B615A]">{t.profile.notificationsBannerDesc}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('saath_notif_prompt_dismissed', '1');
                    setShowNotifBanner(false);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[#6B615A] hover:bg-white cursor-pointer"
                >
                  {t.profile.notificationsLater}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void requestNotificationPermission().then(() => {
                      localStorage.setItem('saath_notif_prompt_dismissed', '1');
                      setShowNotifBanner(false);
                    });
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.profile.notificationsEnableBtn}
                </button>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'discover' && (
          <DiscoverView
            profiles={scoreAndRankProfiles(
              localizedProfiles,
              localizedAccount.profile,
              localizedAccount.preferences,
              locale
            )}
            viewerProfile={localizedAccount.profile}
            membership={localizedAccount.membership}
            dailyRemaining={localizedAccount.dailyIntrosRemaining}
            priorityRemaining={localizedAccount.priorityNotesRemaining}
            shortlistedIds={shortlistedIds}
            onToggleShortlist={handleToggleShortlist}
            onSendInterest={handleSendInterest}
            onPassProfile={(id) => {
              if (backendMode === 'api') saathApi.passProfile(id).catch(() => {});
            }}
            onUndoPassProfile={(id) => {
              if (backendMode === 'api') saathApi.undoPass(id).catch(() => {});
            }}
            onGoToShortlist={() => {
              setInterestsTab('shortlisted');
              setActiveTab('interests');
            }}
            onOpenMembership={() => setActiveTab('membership')}
            onReportProfile={(p, reason) => {
              if (backendMode === 'api') {
                saathApi
                  .reportUser({ reportedUserId: p.userId || p.id, reason })
                  .catch(() => {});
              }
              showToast(
                `${t.toasts.reportedProfilePrefix} ${p.name}. ${t.toasts.reportedProfileSuffix}`
              );
            }}
          />
        )}

        {activeTab === 'interests' && (
          <InterestsView
            interests={localizedInterests}
            shortlistedProfiles={shortlistedProfiles}
            membership={localizedAccount.membership}
            shortlistedByCount={localizedAccount.shortlistedByCount ?? 4}
            initialTab={interestsTab}
            onAcceptInterest={handleAcceptInterest}
            onDeclineInterest={handleDeclineInterest}
            onGoToDiscover={() => setActiveTab('discover')}
            onOpenMembership={() => setActiveTab('membership')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            conversations={localizedConversations}
            mobileShowThread={chatMobileThread}
            onMobileShowThreadChange={setChatMobileThread}
            onSelectConversation={(convId) => {
              if (backendMode !== 'api') return;
              saathApi
                .getConversationMessages(convId)
                .then((res) => {
                  const mapped = (res.conversation?.messages || []).map((m) =>
                    mapBackendMessage(m, viewerUserId)
                  );
                  setConversations((prev) =>
                    prev.map((c) => (c.id === convId ? { ...c, messages: mapped } : c))
                  );
                })
                .catch(() => {});
            }}
            onSendMessage={handleSendMessage}
            onRespondMeeting={handleRespondMeeting}
            onUpdateWeMet={handleUpdateWeMet}
            onCloseConversation={handleCloseConversation}
            onReportConversation={handleReportConversation}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            account={localizedAccount}
            onOpenMembership={() => setActiveTab('membership')}
            onUpdateAccount={(updated) => {
              setAccount(updated);
              if (backendMode === 'api') {
                Promise.all([
                  saathApi.updateMe(serializeProfileForBackend(updated.profile)),
                  saathApi.updatePreferences(serializePreferencesForBackend(updated.preferences)),
                ]).catch(() => {});
              }
            }}
          />
        )}

        {activeTab === 'membership' && (
          <MembershipView
            currentTier={localizedAccount.membership}
            currentCycle={localizedAccount.billingCycle ?? 'monthly'}
            onCheckoutTier={async (tier, cycle) => {
              const apiTier = mapMembershipToApiTier(tier);
              const apiCycle = cycle === 'quarterly' ? 'QUARTERLY' : 'MONTHLY';
              if (backendMode === 'api') {
                const res = await saathApi.checkoutMembership(apiTier, apiCycle);
                return { orderId: res.orderId, amountInr: res.amountInr };
              }
              const prices: Record<typeof tier, { monthly: number; quarterly: number }> = {
                Free: { monthly: 0, quarterly: 0 },
                'Saath Starter': { monthly: 499, quarterly: 1199 },
                'Saath Plus': { monthly: 1499, quarterly: 2999 },
                'Saath Concierge': { monthly: 4999, quarterly: 11999 },
              };
              return {
                orderId: `order_demo_${Date.now()}`,
                amountInr: prices[tier][cycle],
              };
            }}
            onConfirmPayment={async (tier, cycle, orderId) => {
              const dailyMap: Record<typeof tier, number> = {
                Free: 6,
                'Saath Starter': 10,
                'Saath Plus': 15,
                'Saath Concierge': 25,
              };
              const priorityMap: Record<typeof tier, number> = {
                Free: 1,
                'Saath Starter': 4,
                'Saath Plus': 10,
                'Saath Concierge': 25,
              };

              if (backendMode === 'api') {
                const apiTier = mapMembershipToApiTier(tier);
                const apiCycle = cycle === 'quarterly' ? 'QUARTERLY' : 'MONTHLY';
                if (apiTier === 'FREE') {
                  const res = await saathApi.subscribeMembership('FREE', 'MONTHLY');
                  setAccount((prev) => ({
                    ...prev,
                    membership: tier,
                    billingCycle: 'monthly',
                    dailyIntrosRemaining: res.quotas.dailyIntrosRemaining,
                    priorityNotesRemaining: res.quotas.priorityNotesRemaining,
                  }));
                } else {
                  const res = await saathApi.confirmMembershipWebhook({
                    orderId: orderId || `order_saath_${Date.now()}`,
                    tier: apiTier,
                    billingCycle: apiCycle,
                  });
                  setAccount((prev) => ({
                    ...prev,
                    membership: tier,
                    billingCycle: cycle,
                    dailyIntrosRemaining: res.quotas.dailyIntrosRemaining,
                    priorityNotesRemaining: res.quotas.priorityNotesRemaining,
                  }));
                }
              } else {
                setAccount((prev) => ({
                  ...prev,
                  membership: tier,
                  billingCycle: cycle,
                  dailyIntrosRemaining: dailyMap[tier],
                  priorityNotesRemaining: priorityMap[tier],
                }));
              }

              showToast(
                `${t.toasts.switchedPlanPrefix} ${t.enums.membership[tier]} ${t.toasts.switchedPlanSuffix}`.trim()
              );
            }}
            onRequestConcierge={async (requestType, note) => {
              if (backendMode === 'api') {
                await saathApi.requestConcierge(requestType, note);
              }
              showToast(t.membership.conciergeSentToast);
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
