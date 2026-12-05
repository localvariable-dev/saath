/** Match conversations with turn-taking indicators, meeting invites, and safety nudges. */
import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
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

interface ChatViewProps {
  conversations: Conversation[];
  onSendMessage: (
    convId: string,
    text: string,
    meetingProposal?: Conversation['messages'][0]['meetingProposal']
  ) => void;
  onUpdateWeMet: (convId: string, status: 'met_positive' | 'met_no_spark') => void;
  onCloseConversation: (convId: string, reason: string) => void;
  onReportConversation: (conv: Conversation, reason: string) => void;
}

const RISKY_KEYWORDS = ['idiot', 'stupid', 'ugly', 'send money', 'upi', 'whatsapp now', 'shut up'];

export const ChatView: React.FC<ChatViewProps> = ({
  conversations,
  onSendMessage,
  onUpdateWeMet,
  onCloseConversation,
  onReportConversation,
}) => {
  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [nudgeWarning, setNudgeWarning] = useState<string | null>(null);

  const [showPlanner, setShowPlanner] = useState(false);
  const [meetType, setMeetType] = useState<'Coffee' | 'Video Call' | 'Family Intro'>('Coffee');
  const [meetDate, setMeetDate] = useState('This Saturday, 11:00 AM');
  const [meetLoc, setMeetLoc] = useState('Third Wave Coffee, Indiranagar');

  const [showFamilyCard, setShowFamilyCard] = useState(false);
  const [showWeMet, setShowWeMet] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeReason, setCloseReason] = useState(
    'I’m focusing on another connection and wish you the very best.'
  );
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Disrespectful or pressuring messages');

  const activeConv = conversations.find((c) => c.id === selectedId) ?? conversations[0];

  const handleSend = (e: React.FormEvent, bypassNudge = false) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;

    const lower = draft.toLowerCase();
    const hit = RISKY_KEYWORDS.find((kw) => lower.includes(kw));
    if (hit && !bypassNudge) {
      setNudgeWarning(
        `Are you sure you want to send this? Messages with "${hit}" can feel disrespectful or risky. Take a breath or rephrase.`
      );
      return;
    }

    onSendMessage(activeConv.id, draft.trim());
    setDraft('');
    setNudgeWarning(null);
  };

  const handleProposeMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv) return;
    onSendMessage(activeConv.id, `Suggested a ${meetType}: ${meetDate} at ${meetLoc}`, {
      type: meetType,
      date: meetDate,
      location: meetLoc,
      status: 'proposed',
    });
    setShowPlanner(false);
  };

  if (conversations.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-[#EAE2D6] p-10 text-center space-y-3">
          <HeartHandshake className="w-10 h-10 text-[#8B2635] mx-auto" />
          <h2 className="font-display text-3xl font-semibold">No active conversations yet</h2>
          <p className="text-sm text-[#6B615A]">
            Accept an incoming interest or send a thoughtful note in Discover to begin chatting.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="bg-white rounded-3xl border border-[#EAE2D6] shadow-xs overflow-hidden grid md:grid-cols-[300px_1fr] min-h-[620px]">
        <div className="border-r border-[#EAE2D6] bg-[#FAF7F2]/60 flex flex-col">
          <div className="p-4 border-b border-[#EAE2D6]">
            <h2 className="font-display text-2xl font-semibold text-[#1F1A17]">Conversations</h2>
            <p className="text-xs text-[#6B615A]">Clear turn-taking prevents ghosting</p>
          </div>
          <div className="divide-y divide-[#EAE2D6] overflow-y-auto flex-1">
            {conversations.map((conv) => {
              const isSelected = conv.id === activeConv?.id;
              const lastMsg = conv.messages[conv.messages.length - 1];
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSelectedId(conv.id)}
                  className={`w-full p-4 text-left flex items-start gap-3 transition cursor-pointer ${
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
                          Your Turn
                        </span>
                      )}
                      {conv.turn === 'theirs' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EAE2D6] text-[#4A413B]">
                          Their Turn
                        </span>
                      )}
                      {conv.turn === 'new' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#2E6F40] text-white">
                          New Match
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
          <div className="flex flex-col h-full">
            <div className="p-4 sm:px-6 border-b border-[#EAE2D6] flex flex-wrap items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-3">
                <img
                  src={activeConv.profile.photos[0]?.url}
                  alt={activeConv.profile.name}
                  className="w-11 h-11 rounded-full object-cover"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-semibold text-base text-[#1F1A17]">{activeConv.profile.name}</h3>
                    {activeConv.profile.verifiedId && <CheckCircle2 className="w-4 h-4 text-[#2E6F40]" />}
                  </div>
                  <p className="text-xs text-[#6B615A]">
                    {activeConv.profile.profession} • {activeConv.profile.city}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPlanner(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE2D6] text-xs font-semibold text-[#1F1A17] flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#8B2635]" /> Plan Meet / Call
                </button>
                <button
                  type="button"
                  onClick={() => setShowFamilyCard(true)}
                  className="px-3 py-1.5 rounded-xl border border-[#DFD6C7] hover:bg-[#FAF7F2] text-xs font-semibold text-[#1F1A17] flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" /> Family-Safe Card
                </button>
                <button
                  type="button"
                  onClick={() => setShowWeMet(true)}
                  className="px-3 py-1.5 rounded-xl border border-[#DFD6C7] hover:bg-[#FAF7F2] text-xs font-semibold text-[#2E6F40] flex items-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" /> We Met
                </button>
                <button
                  type="button"
                  onClick={() => setShowCloseModal(true)}
                  title="Close conversation politely"
                  className="p-2 rounded-xl border border-[#DFD6C7] text-[#6B615A] hover:text-[#1F1A17] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportModal(true)}
                  title="Report user"
                  className="p-2 rounded-xl border border-[#DFD6C7] text-[#6B615A] hover:text-[#B42318] cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-6 py-2.5 bg-[#FAF7F2] border-b border-[#EAE2D6] text-xs text-[#6B615A] flex items-center justify-between">
              <span>
                <strong className="text-[#8B2635]">Context:</strong> {activeConv.anchoredContext}
              </span>
              {activeConv.weMetStatus === 'met_positive' && (
                <span className="text-[#2E6F40] font-semibold">Marked: Met in person ✓</span>
              )}
            </div>

            <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto bg-[#FAF7F2]/30 max-h-[380px]">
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
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    {msg.anchoredTo && (
                      <span className="text-[11px] text-[#8B2635] mb-1 px-1">
                        Re: {msg.anchoredTo}
                      </span>
                    )}
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isMe
                          ? 'bg-[#8B2635] text-white rounded-br-xs'
                          : 'bg-white border border-[#EAE2D6] text-[#1F1A17] rounded-bl-xs'
                      }`}
                    >
                      {msg.meetingProposal ? (
                        <div className="space-y-1">
                          <div className="text-xs font-bold uppercase tracking-wider opacity-90 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" /> {msg.meetingProposal.type} Proposal
                          </div>
                          <div className="font-semibold">{msg.meetingProposal.date}</div>
                          <div className="text-xs opacity-90">{msg.meetingProposal.location}</div>
                        </div>
                      ) : (
                        msg.text
                      )}
                    </div>
                    <span className="text-[10px] text-[#8C8076] mt-1 px-1">{msg.timestamp}</span>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-2 border-t border-[#EAE2D6] bg-white flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-semibold text-[#8B2635] shrink-0 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Starters:
              </span>
              {activeConv.profile.convoStarters.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDraft(s)}
                  className="shrink-0 text-xs px-3 py-1 rounded-full bg-[#F4EFE6] hover:bg-[#EAE2D6] text-[#1F1A17] cursor-pointer"
                >
                  {s}
                </button>
              ))}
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
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSend(e, true)}
                    className="text-xs font-semibold text-[#B42318] cursor-pointer"
                  >
                    Send anyway
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={(e) => handleSend(e, false)} className="p-4 border-t border-[#EAE2D6] bg-white flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Reply to ${activeConv.profile.name.split(' ')[0]}...`}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B2635]/30"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#8B2635] hover:bg-[#721D2A] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                Send <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {showPlanner && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleProposeMeeting} className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Plan a Safe First Meeting</h3>
              <button type="button" onClick={() => setShowPlanner(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2">
              {(['Coffee', 'Video Call', 'Family Intro'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMeetType(t)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    meetType === t ? 'bg-[#8B2635] text-white border-[#8B2635]' : 'border-[#DFD6C7]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">Suggested Day & Time</label>
              <input
                value={meetDate}
                onChange={(e) => setMeetDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B615A] mb-1">Public Café or Video Link</label>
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
              Send Meeting Proposal
            </button>
          </form>
        </div>
      )}

      {showFamilyCard && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Family-Safe Profile Summary</h3>
              <button type="button" onClick={() => setShowFamilyCard(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#6B615A]">
              Share this clean summary with parents or siblings—private chat messages and contact details are excluded.
            </p>
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#DFD6C7] space-y-2 text-sm">
              <div className="font-display text-xl font-semibold">
                {activeConv.profile.name}, {activeConv.profile.age} ({activeConv.profile.height})
              </div>
              <div className="text-xs text-[#4A413B]">
                {activeConv.profile.profession} at {activeConv.profile.company}
              </div>
              <div className="text-xs text-[#4A413B]">Education: {activeConv.profile.education}</div>
              <div className="text-xs text-[#4A413B]">
                City: {activeConv.profile.city} • Family Hometown: {activeConv.profile.hometown}
              </div>
              <div className="text-xs text-[#4A413B]">
                Faith & Roots: {activeConv.profile.faith}, {activeConv.profile.community} ({activeConv.profile.motherTongue})
              </div>
              <div className="text-xs text-[#4A413B]">Diet: {activeConv.profile.diet}</div>
            </div>
            <button
              type="button"
              onClick={() => setShowFamilyCard(false)}
              className="w-full py-2.5 rounded-xl bg-[#1F1A17] text-white text-sm font-semibold cursor-pointer"
            >
              Copy Family-Safe Link
            </button>
          </div>
        </div>
      )}

      {showWeMet && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">
              Did you meet {activeConv.profile.name.split(' ')[0]}?
            </h3>
            <p className="text-xs text-[#6B615A]">
              Private outcome feedback helps Saath measure real-world success instead of time spent in the app.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateWeMet(activeConv.id, 'met_positive');
                  setShowWeMet(false);
                }}
                className="w-full p-3 rounded-xl border border-[#2E6F40] bg-[#2E6F40]/5 text-left text-sm font-semibold text-[#2E6F40] cursor-pointer"
              >
                Yes, we met & would like to keep getting to know each other
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateWeMet(activeConv.id, 'met_no_spark');
                  setShowWeMet(false);
                }}
                className="w-full p-3 rounded-xl border border-[#DFD6C7] text-left text-sm font-medium text-[#4A413B] cursor-pointer"
              >
                Yes, we met, but it wasn’t the right match
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowWeMet(false)}
              className="w-full py-2 text-xs text-[#6B615A] cursor-pointer"
            >
              Not yet
            </button>
          </div>
        </div>
      )}

      {showCloseModal && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">End Conversation Kindly</h3>
            <p className="text-xs text-[#6B615A]">
              Instead of disappearing silently, send a respectful closing note to {activeConv.profile.name.split(' ')[0]}.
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
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseConversation(activeConv.id, closeReason);
                  setShowCloseModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#1F1A17] text-white text-sm font-semibold cursor-pointer"
              >
                Send & Close Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && activeConv && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold">Report {activeConv.profile.name}</h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] text-sm bg-white"
            >
              <option>Disrespectful or pressuring messages</option>
              <option>Financial solicitation / scam</option>
              <option>Fake identity or misrepresented profile</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#6B615A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onReportConversation(activeConv, reportReason);
                  setShowReportModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#B42318] text-white text-sm font-semibold cursor-pointer"
              >
                Report & Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
