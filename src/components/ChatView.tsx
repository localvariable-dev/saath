/** Bilingual match conversations with turn-taking indicators, meeting invites, Family Biodata Card, and safety nudges. */
import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Flag,
  HeartHandshake,
  LogOut,
  Send,
  Share2,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { Conversation } from '../types';
import { useLocale } from '../i18n/LocaleContext';
import { FamilyBiodataModal } from './FamilyBiodataModal';

interface ChatViewProps {
  conversations: Conversation[];
  mobileShowThread?: boolean;
  onMobileShowThreadChange?: (show: boolean) => void;
  onSelectConversation?: (convId: string) => void;
  onSendMessage: (
    convId: string,
    text: string,
    meetingProposal?: Conversation['messages'][0]['meetingProposal']
  ) => void;
  onRespondMeeting?: (convId: string, messageId: string, status: 'accepted' | 'declined') => void;
  onUpdateWeMet: (convId: string, status: 'met_positive' | 'met_no_spark') => void;
  onCloseConversation: (convId: string, reason: string) => void;
  onReportConversation: (conv: Conversation, reason: string) => void;
}

const RISKY_KEYWORDS = ['idiot', 'stupid', 'ugly', 'send money', 'upi', 'whatsapp now', 'shut up', 'पैसे पाठवा', 'मूर्ख'];

export const ChatView: React.FC<ChatViewProps> = ({
  conversations,
  mobileShowThread: controlledMobileShowThread,
  onMobileShowThreadChange,
  onSelectConversation,
  onSendMessage,
  onRespondMeeting,
  onUpdateWeMet,
  onCloseConversation,
  onReportConversation,
}) => {
  const { t } = useLocale();
  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id ?? '');
  const [internalMobileShowThread, setInternalMobileShowThread] = useState(false);
  const mobileShowThread = controlledMobileShowThread ?? internalMobileShowThread;
  const setMobileShowThread = (show: boolean) => {
    setInternalMobileShowThread(show);
    onMobileShowThreadChange?.(show);
  };
  const [showStarters, setShowStarters] = useState(false);
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [nudgeWarning, setNudgeWarning] = useState<string | null>(null);

  const [showPlanner, setShowPlanner] = useState(false);
  const [meetType, setMeetType] = useState<'Coffee' | 'Video Call' | 'Family Intro'>('Coffee');
  const [meetDate, setMeetDate] = useState(t.chat.defaultMeetDate);
  const [meetLoc, setMeetLoc] = useState(t.chat.defaultMeetLoc);

  const [showFamilyCard, setShowFamilyCard] = useState(false);
  const [showWeMet, setShowWeMet] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeReason, setCloseReason] = useState(t.chat.defaultCloseReason);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState(t.chat.reportReasons[0]);

  useEffect(() => {
    setMeetDate(t.chat.defaultMeetDate);
    setMeetLoc(t.chat.defaultMeetLoc);
    setCloseReason(t.chat.defaultCloseReason);
    setReportReason(t.chat.reportReasons[0]);
  }, [t]);

  const activeConv = conversations.find((c) => c.id === selectedId) ?? conversations[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.id, activeConv?.messages.length, mobileShowThread]);

  const handleSend = (e: React.FormEvent, bypassNudge = false) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;

    const lower = draft.toLowerCase();
    const hit = RISKY_KEYWORDS.find((kw) => lower.includes(kw));
    if (hit && !bypassNudge) {
      setNudgeWarning(`${t.chat.nudgePrefix} "${hit}" ${t.chat.nudgeSuffix}`);
      return;
    }

    onSendMessage(activeConv.id, draft.trim());
    setDraft('');
    setNudgeWarning(null);
  };

  const handleProposeMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv) return;
    const typeLabel = t.enums.meetingType[meetType];
    onSendMessage(
      activeConv.id,
      `${t.chat.proposalMsgPrefix} ${typeLabel}: ${meetDate} (${t.chat.atWord} ${meetLoc})`,
      {
        type: meetType,
        date: meetDate,
        location: meetLoc,
        status: 'proposed',
      }
    );
    setShowPlanner(false);
  };

  if (conversations.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-[#EAE2D6] p-10 text-center space-y-3">
          <HeartHandshake className="w-10 h-10 text-[#8B2635] mx-auto" />
          <h2 className="font-display text-3xl font-semibold">{t.chat.emptyTitle}</h2>
          <p className="text-sm text-[#6B615A]">{t.chat.emptyDesc}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-2 sm:py-6 overflow-x-hidden">
      <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-[#EAE2D6] shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-[300px_1fr] h-[calc(100dvh-8.75rem)] md:h-[640px]">
        <div
          className={`min-w-0 w-full border-r border-[#EAE2D6] bg-[#FAF7F2]/60 flex-col min-h-0 ${
            mobileShowThread ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#EAE2D6]">
            <h2 className="font-display text-2xl font-semibold text-[#1F1A17]">
              {t.chat.sidebarTitle}
            </h2>
            <p className="text-xs text-[#6B615A]">{t.chat.sidebarSubtitle}</p>
          </div>
          <div className="divide-y divide-[#EAE2D6] overflow-y-auto flex-1">
            {conversations.map((conv) => {
              const isSelected = conv.id === activeConv?.id;
              const lastMsg = conv.messages[conv.messages.length - 1];
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(conv.id);
                    onSelectConversation?.(conv.id);
                    setMobileShowThread(true);
                  }}
                  className={`w-full p-3.5 sm:p-4 text-left flex items-start gap-3 transition cursor-pointer ${
                    isSelected ? 'bg-white border-l-4 border-l-[#8B2635]' : 'hover:bg-white/70'
                  }`}
                >
                  <img
                    src={conv.profile.photos[0]?.url}
                    alt={conv.profile.name}
                    className="w-12 h-12 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-sm text-[#1F1A17] truncate">
                        {conv.profile.name}
                      </span>
                      <span className="text-[11px] text-[#6B615A] shrink-0">{conv.lastActive}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      {conv.turn === 'yours' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#8B2635] text-white">
                          {t.chat.yourTurn}
                        </span>
                      )}
                      {conv.turn === 'theirs' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EAE2D6] text-[#4A413B]">
                          {t.chat.theirTurn}
                        </span>
                      )}
                      {conv.turn === 'new' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#2E6F40] text-white">
                          {t.chat.newMatch}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B615A] truncate mt-1">{lastMsg?.text}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {activeConv && (
          <div
            className={`min-w-0 w-full flex-col h-full min-h-0 ${
              mobileShowThread ? 'flex' : 'hidden md:flex'
            }`}
          >
            <div className="px-3 py-2.5 sm:p-4 sm:px-6 border-b border-[#EAE2D6] flex flex-col gap-2 bg-white shrink-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    aria-label={t.chat.backToChats}
                    className="md:hidden p-1.5 -ml-1 rounded-xl text-[#1F1A17] hover:bg-[#F4EFE6] cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <img
                    src={activeConv.profile.photos[0]?.url}
                    alt={activeConv.profile.name}
                    className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-[#1F1A17] truncate">
                        {activeConv.profile.name}
                      </h3>
                      {activeConv.profile.verifiedId && (
                        <CheckCircle2 className="w-4 h-4 text-[#2E6F40] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#6B615A] truncate">
                      {activeConv.profile.profession} • {activeConv.profile.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowCloseModal(true)}
                    title={t.chat.closeChatTooltip}
                    aria-label={t.chat.closeChatTooltip}
                    className="p-1.5 sm:p-2 rounded-xl border border-[#DFD6C7] text-[#6B615A] hover:text-[#1F1A17] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReportModal(true)}
                    title={t.chat.reportUserTooltip}
                    aria-label={t.chat.reportUserTooltip}
                    className="p-1.5 sm:p-2 rounded-xl border border-[#DFD6C7] text-[#6B615A] hover:text-[#B42318] cursor-pointer"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowPlanner(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D6] text-[11px] sm:text-xs font-semibold text-[#1F1A17] flex items-center gap-1 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#8B2635] shrink-0" /> {t.chat.planMeetCall}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFamilyCard(true)}
                  className="px-2.5 py-1.5 rounded-xl border border-[#DFD6C7] hover:bg-[#FAF7F2] text-[11px] sm:text-xs font-semibold text-[#1F1A17] flex items-center gap-1 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" /> {t.chat.familyBiodataCard}
                </button>
                <button
                  type="button"
                  onClick={() => setShowWeMet(true)}
                  title={t.chat.weMet}
                  className="px-2.5 py-1.5 rounded-xl border border-[#DFD6C7] hover:bg-[#FAF7F2] text-[11px] sm:text-xs font-semibold text-[#2E6F40] flex items-center gap-1 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 shrink-0" /> {t.chat.weMet}
                </button>
              </div>
            </div>

            <div className="px-3.5 sm:px-6 py-2 bg-[#FAF7F2] border-b border-[#EAE2D6] text-[11px] sm:text-xs text-[#6B615A] flex flex-wrap items-center justify-between gap-1.5 shrink-0">
              <span className="break-words min-w-0">
                <strong className="text-[#8B2635]">{t.chat.contextPrefix}</strong>{' '}
                {activeConv.anchoredContext}
              </span>
              {activeConv.weMetStatus === 'met_positive' && (
                <span className="text-[#2E6F40] font-semibold shrink-0">{t.chat.markedMet}</span>
              )}
            </div>

            <div
              className={`px-3.5 sm:px-6 py-1.5 text-[11px] font-medium border-b border-[#EAE2D6] shrink-0 ${
                activeConv.turn === 'yours' || activeConv.turn === 'new'
                  ? 'bg-[#8B2635]/5 text-[#8B2635]'
                  : 'bg-white text-[#6B615A]'
              }`}
            >
              {activeConv.turn === 'yours' || activeConv.turn === 'new'
                ? t.chat.turnYoursBanner
                : t.chat.turnTheirsBanner}
            </div>

            <div className="flex-1 min-h-0 p-3 sm:p-6 space-y-3.5 overflow-y-auto overflow-x-hidden bg-[#FAF7F2]/30">
              {activeConv.messages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="text-center">
                      <span className="inline-block px-3 py-1 rounded-full bg-[#F4EFE6] text-[11px] text-[#6B615A]">
                        {msg.text}
                      </span>
                    </div>
                  );
                }
                const isMe = msg.sender === 'me';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    {msg.anchoredTo && (
                      <span className="text-[11px] text-[#8B2635] mb-1 px-1">
                        {t.chat.rePrefix} {msg.anchoredTo}
                      </span>
                    )}
                    <div
                      className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-3.5 sm:px-4 py-2.5 text-sm leading-relaxed break-words ${
                        isMe
                          ? 'bg-[#8B2635] text-white rounded-br-xs'
                          : 'bg-white border border-[#EAE2D6] text-[#1F1A17] rounded-bl-xs'
                      }`}
                    >
                      {msg.meetingProposal ? (
                        <div className="space-y-1.5">
                          <div className="text-xs font-bold uppercase tracking-wider opacity-90 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />{' '}
                            {t.enums.meetingType[msg.meetingProposal.type]} {t.chat.proposalSuffix}
                          </div>
                          <div className="font-semibold">{msg.meetingProposal.date}</div>
                          <div className="text-xs opacity-90">{msg.meetingProposal.location}</div>
                          {msg.meetingProposal.status === 'accepted' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#2E6F40]/15 text-[#2E6F40]">
                              <Check className="w-3 h-3" /> {t.chat.proposalAccepted}
                            </span>
                          )}
                          {msg.meetingProposal.status === 'declined' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/10 text-[#6B615A]">
                              {t.chat.proposalDeclined}
                            </span>
                          )}
                          {msg.meetingProposal.status === 'proposed' && !isMe && onRespondMeeting && (
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => onRespondMeeting(activeConv.id, msg.id, 'accepted')}
                                className="px-3 py-1 rounded-lg bg-[#2E6F40] text-white text-xs font-semibold cursor-pointer"
                              >
                                {t.chat.acceptProposal}
                              </button>
                              <button
                                type="button"
                                onClick={() => onRespondMeeting(activeConv.id, msg.id, 'declined')}
                                className="px-3 py-1 rounded-lg border border-[#DFD6C7] text-[#4A413B] text-xs font-semibold cursor-pointer"
                              >
                                {t.chat.declineProposal}
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        msg.text
                      )}
                    </div>
                    <span className="text-[10px] text-[#8C8076] mt-1 px-1 flex items-center gap-1">
                      {msg.timestamp}
                      {isMe && <CheckCheck className="w-3 h-3 text-[#2E6F40]" />}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-2 sm:px-5 border-t border-[#EAE2D6] bg-white shrink-0">
              <button
                type="button"
                onClick={() => setShowStarters((v) => !v)}
                className="text-[11px] font-semibold text-[#8B2635] flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>{t.chat.startersPrefix}</span>
                <span className="text-[#6B615A] font-normal">
                  ({activeConv.profile.convoStarters.length})
                </span>
              </button>
              {showStarters && (
                <div className="mt-2 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {activeConv.profile.convoStarters.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setDraft(s);
                        setShowStarters(false);
                      }}
                      className="text-left text-xs px-3 py-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D6] text-[#1F1A17] break-words cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {nudgeWarning && (
              <div className="mx-5 mb-2 p-3 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#B42318]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{nudgeWarning}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setNudgeWarning(null)}
                    className="text-xs font-semibold text-[#1F1A17] underline cursor-pointer"
                  >
                    {t.chat.nudgeEdit}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSend(e, true)}
                    className="text-xs font-semibold text-[#B42318] cursor-pointer"
                  >
                    {t.chat.nudgeSendAnyway}
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => handleSend(e, false)}
              className="px-3 py-2.5 sm:p-4 border-t border-[#EAE2D6] bg-white flex items-center gap-2 shrink-0"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`${t.chat.replyPlaceholderPrefix} ${activeConv.profile.name.split(' ')[0]}...`}
                className="min-w-0 flex-1 px-3.5 sm:px-4 py-2.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B2635]/30"
              />
              <button
                type="submit"
                className="px-3.5 sm:px-5 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span className="hidden sm:inline">{t.chat.sendBtn}</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {showPlanner && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleProposeMeeting}
            className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">{t.chat.plannerTitle}</h3>
              <button
                type="button"
                onClick={() => setShowPlanner(false)}
                aria-label={t.chat.cancel}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2">
              {(['Coffee', 'Video Call', 'Family Intro'] as const).map((mt) => (
                <button
                  key={mt}
                  type="button"
                  onClick={() => setMeetType(mt)}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    meetType === mt ? 'bg-[#8B2635] text-white border-[#8B2635]' : 'border-[#DFD6C7]'
                  }`}
                >
                  {t.enums.meetingType[mt]}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.chat.suggestedDayTime}
              </label>
              <input
                value={meetDate}
                onChange={(e) => setMeetDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">
                {t.chat.publicPlaceLabel}
              </label>
              <input
                value={meetLoc}
                onChange={(e) => setMeetLoc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#8B2635] text-white text-sm font-semibold cursor-pointer"
            >
              {t.chat.sendProposalBtn}
            </button>
          </form>
        </div>
      )}

      {showFamilyCard && activeConv && (
        <FamilyBiodataModal
          profile={activeConv.profile}
          isMatchedContext={true}
          onClose={() => setShowFamilyCard(false)}
        />
      )}

      {showWeMet && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">
              {t.chat.weMetTitlePrefix} {activeConv.profile.name.split(' ')[0]}?
            </h3>
            <p className="text-xs text-[#6B615A]">{t.chat.weMetDesc}</p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateWeMet(activeConv.id, 'met_positive');
                  setShowWeMet(false);
                }}
                className="w-full p-3 rounded-xl border border-[#2E6F40] bg-[#2E6F40]/5 text-left text-sm font-semibold text-[#2E6F40] cursor-pointer"
              >
                {t.chat.weMetPositive}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateWeMet(activeConv.id, 'met_no_spark');
                  setShowWeMet(false);
                }}
                className="w-full p-3 rounded-xl border border-[#DFD6C7] text-left text-sm font-medium text-[#4A413B] cursor-pointer"
              >
                {t.chat.weMetNoSpark}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowWeMet(false)}
              className="w-full py-2 text-xs text-[#6B615A] cursor-pointer"
            >
              {t.chat.notYet}
            </button>
          </div>
        </div>
      )}

      {showCloseModal && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">{t.chat.closeModalTitle}</h3>
            <p className="text-xs text-[#6B615A]">
              {t.chat.closeModalDescPrefix} {activeConv.profile.name.split(' ')[0]}.
            </p>
            <textarea
              rows={3}
              value={closeReason}
              onChange={(e) => setCloseReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCloseModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#6B615A] cursor-pointer"
              >
                {t.chat.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseConversation(activeConv.id, closeReason);
                  setShowCloseModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#1F1A17] text-white text-sm font-semibold cursor-pointer"
              >
                {t.chat.sendCloseBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">
              {t.chat.reportTitlePrefix} {activeConv.profile.name}
            </h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
            >
              {t.chat.reportReasons.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#6B615A] cursor-pointer"
              >
                {t.chat.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onReportConversation(activeConv, reportReason);
                  setShowReportModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#B42318] text-white text-sm font-semibold cursor-pointer"
              >
                {t.chat.reportBlockBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
