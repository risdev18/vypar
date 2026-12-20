import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart2,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Pin,
  Plus,
  Reply,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Users,
  X,
} from 'lucide-react';
import { INDUSTRY_META } from '../data/seedData';
import {
  AppScreen,
  CommunityGroup,
  CommunityMember,
  CommunityMessage,
  StoreProfile,
} from '../types';

interface DukaanCircleProps {
  store: StoreProfile;
  groups: CommunityGroup[];
  members: CommunityMember[];
  messages: CommunityMessage[];
  onSendMessage: (msg: Omit<CommunityMessage, 'id' | 'createdAt' | 'reactions'>) => void;
  onReactMessage: (msgId: string, emoji: string) => void;
  onVotePoll: (msgId: string, optionId: string) => void;
  onTogglePin: (msgId: string) => void;
  onNavigate: (s: AppScreen) => void;
}

export function getCommunityBlockReason(store: StoreProfile): string | null {
  if (store.communitySuspended) {
    return 'Your Community access has been suspended by the Platform Admin.';
  }
  if (!store.registrationCompleted) {
    return 'Complete your business registration before requesting Dukaan Circle access.';
  }
  if (store.subscriptionStatus === 'free') {
    return 'Dukaan Circle is a premium feature for paid subscribers only. Free plans do not include Community access.';
  }
  if (store.subscriptionStatus === 'expired') {
    return 'Your subscription has expired. Renew your plan to restore Dukaan Circle access.';
  }
  if (store.subscriptionStatus === 'pending' || store.subscriptionStatus === 'failed' || store.subscriptionStatus === 'cancelled') {
    return `Your subscription payment is ${store.subscriptionStatus}. An active paid subscription is required.`;
  }
  if (!store.communityEnabled) {
    return 'Your subscription is active, awaiting Super Admin Community authorization.';
  }
  return null;
}

export const DukaanCircle: React.FC<DukaanCircleProps> = ({
  store,
  groups,
  members,
  messages,
  onSendMessage,
  onReactMessage,
  onVotePoll,
  onTogglePin,
  onNavigate,
}) => {
  const blockReason = getCommunityBlockReason(store);

  // Strict security rule: NEVER render or expose group names, chats, or members when blocked!
  if (blockReason) {
    return (
      <div className="min-h-screen bg-[#EEEDE8] p-4 md:p-8 text-[#1A1C1A] flex flex-col">
        <div className="mx-auto w-full max-w-2xl">
          <button
            onClick={() => onNavigate('dashboard')}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold shadow-card hover:bg-neutral-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </button>

          <div className="rounded-[32px] bg-white p-8 md:p-10 text-center shadow-float">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E4ECE7] text-[#4F6D5F]">
              <Lock className="h-8 w-8" />
            </div>
            <span className="rounded-full bg-[#141414] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Premium Shopkeeper Network
            </span>
            <h1 className="mt-3 text-2xl font-extrabold">Dukaan Circle Locked</h1>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-neutral-500">
              {blockReason}
            </p>

            <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-[#F7F7F5] p-4 text-left text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Business Registration</span>
                <span className={`font-bold ${store.registrationCompleted ? 'text-emerald-700' : 'text-red-600'}`}>
                  {store.registrationCompleted ? 'Completed ✓' : 'Incomplete'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Subscription Status</span>
                <span className={`font-bold uppercase ${store.subscriptionStatus === 'active' ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {store.subscriptionStatus}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Admin Community Approval</span>
                <span className={`font-bold ${store.communityEnabled && !store.communitySuspended ? 'text-emerald-700' : 'text-red-600'}`}>
                  {store.communitySuspended ? 'Suspended' : store.communityEnabled ? 'Approved ✓' : 'Not Approved'}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onNavigate('settings')}
                className="rounded-full bg-[#4F6D5F] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-95"
              >
                View Subscription & Settings
              </button>
              <button
                onClick={() => onNavigate('dashboard')}
                className="rounded-full border border-neutral-200 px-6 py-2.5 text-xs font-bold"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User is fully authorized: show ONLY groups matching their registered business category
  const eligibleGroups = useMemo(
    () => groups.filter((g) => g.industry === store.industry),
    [groups, store.industry]
  );

  const [leftTab, setLeftTab] = useState<'groups' | 'dm'>('groups');
  const [groupSearch, setGroupSearch] = useState('');
  const [activeGroupId, setActiveGroupId] = useState<string>(eligibleGroups[0]?.id ?? '');
  const [showMembers, setShowMembers] = useState(false);

  const [draftText, setDraftText] = useState('');
  const [replyTo, setReplyTo] = useState<CommunityMessage | null>(null);
  const [showPollForm, setShowPollForm] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');

  const visibleGroups = eligibleGroups.filter((g) =>
    g.name.toLowerCase().includes(groupSearch.toLowerCase())
  );
  const activeGroup = eligibleGroups.find((g) => g.id === activeGroupId) ?? eligibleGroups[0];
  const groupMessages = messages.filter(
    (m) =>
      m.groupId === activeGroup?.id &&
      (leftTab === 'dm' ? m.type === 'dm' : m.type !== 'dm')
  );
  const pinnedMsg = groupMessages.find((m) => m.isPinned);
  const groupMembers = members.filter((m) => m.groupId === activeGroup?.id && !m.suspended);
  const industryMeta = INDUSTRY_META[store.industry] ?? INDUSTRY_META.general;

  const handleSend = () => {
    if (!activeGroup || !draftText.trim()) return;
    onSendMessage({
      groupId: activeGroup.id,
      senderName: store.ownerName,
      senderShopName: store.name,
      type: leftTab === 'dm' ? 'dm' : 'text',
      body: draftText.trim(),
      replyToText: replyTo?.body,
    });
    setDraftText('');
    setReplyTo(null);
  };

  const handleCreatePoll = () => {
    if (!activeGroup || !pollQuestion.trim() || !pollOpt1.trim() || !pollOpt2.trim()) return;
    onSendMessage({
      groupId: activeGroup.id,
      senderName: store.ownerName,
      senderShopName: store.name,
      type: 'poll',
      body: pollQuestion.trim(),
      pollOptions: [
        { id: 'opt-1', label: pollOpt1.trim(), votes: 0 },
        { id: 'opt-2', label: pollOpt2.trim(), votes: 0 },
      ],
    });
    setPollQuestion('');
    setPollOpt1('');
    setPollOpt2('');
    setShowPollForm(false);
  };

  return (
    <div className="flex h-screen flex-col bg-[#EEEDE8] text-[#1A1C1A]">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEEDE8] hover:bg-neutral-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold">Dukaan Circle</h1>
              <span className="rounded-full bg-[#E4ECE7] px-2.5 py-0.5 text-[10px] font-bold text-[#4F6D5F]">
                {industryMeta.emoji} {industryMeta.label}
              </span>
            </div>
            <p className="text-[11px] text-neutral-500">
              Verified In-App Shopkeeper Community · Active Subscription
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" /> Verified Member
        </span>
      </header>

      {/* Main 3-Pane WhatsApp-Inspired In-App Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT PANE: My Groups / DMs */}
        <aside className="flex w-72 shrink-0 flex-col border-r border-neutral-200 bg-white">
          <div className="p-3 space-y-2.5 border-b border-neutral-100">
            <div className="grid grid-cols-2 rounded-full bg-[#EEEDE8] p-1 text-xs font-bold">
              <button
                onClick={() => setLeftTab('groups')}
                className={`rounded-full py-1.5 transition ${
                  leftTab === 'groups' ? 'bg-[#141414] text-white' : 'text-neutral-600'
                }`}
              >
                My Groups
              </button>
              <button
                onClick={() => setLeftTab('dm')}
                className={`rounded-full py-1.5 transition ${
                  leftTab === 'dm' ? 'bg-[#141414] text-white' : 'text-neutral-600'
                }`}
              >
                Direct Messages
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                placeholder="Search groups..."
                className="w-full rounded-full bg-[#F7F7F5] py-1.5 pl-8 pr-3 text-xs font-medium focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {visibleGroups.map((g) => {
              const active = g.id === activeGroup?.id;
              return (
                <button
                  key={g.id}
                  onClick={() => setActiveGroupId(g.id)}
                  className={`flex w-full items-start justify-between rounded-2xl p-3 text-left transition ${
                    active ? 'bg-[#E4ECE7]' : 'hover:bg-neutral-50'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-extrabold text-[#1A1C1A]">{g.name}</p>
                    <p className="truncate text-[10px] text-neutral-500 mt-0.5">{g.description}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {g.isAnnouncementOnly && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                        Announce
                      </span>
                    )}
                    {g.unreadCount > 0 && (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#4F6D5F] px-1.5 text-[10px] font-bold text-white">
                        {g.unreadCount}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER PANE: Active Conversation */}
        <main className="flex flex-1 flex-col bg-[#F5F4F0] overflow-hidden">
          {activeGroup ? (
            <>
              {/* Group Header */}
              <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-3">
                <div>
                  <h2 className="text-sm font-extrabold">{activeGroup.name}</h2>
                  <p className="text-[11px] text-neutral-500">
                    {activeGroup.description} · Admin: {activeGroup.adminName}
                  </p>
                </div>
                <button
                  onClick={() => setShowMembers((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EEEDE8] px-3 py-1.5 text-xs font-bold hover:bg-neutral-200"
                >
                  <Users className="h-3.5 w-3.5" /> Members ({groupMembers.length})
                </button>
              </div>

              {/* Pinned Message Banner */}
              {pinnedMsg && (
                <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-5 py-2 text-xs text-amber-900">
                  <Pin className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span className="font-bold">Pinned:</span>
                  <span className="truncate">{pinnedMsg.body}</span>
                </div>
              )}

              {/* Messages List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {groupMessages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-neutral-400">
                    <MessageSquare className="h-10 w-10 mb-2 opacity-40" />
                    <p className="text-sm font-bold text-neutral-500">No messages yet</p>
                    <p className="text-xs">Start the conversation with fellow verified shopkeepers.</p>
                  </div>
                ) : (
                  groupMessages.map((m) => {
                    const isMe = m.senderShopName === store.name;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-md rounded-2xl px-4 py-2.5 shadow-sm ${
                            isMe ? 'bg-[#4F6D5F] text-white' : 'bg-white text-[#1A1C1A]'
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-3 text-[10px] opacity-80">
                            <span className="font-bold">
                              {m.senderName} ({m.senderShopName})
                            </span>
                            <span>
                              {new Date(m.createdAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          {m.replyToText && (
                            <div className="mb-1.5 rounded-lg bg-black/10 px-2.5 py-1 text-[10px] italic">
                              Replying to: {m.replyToText}
                            </div>
                          )}

                          {m.type === 'image' && (
                            <div className="mb-1.5 flex items-center gap-2 rounded-xl bg-black/10 px-3 py-2 text-xs font-bold">
                              <ImageIcon className="h-4 w-4" /> {m.mediaName || 'Photo attachment'}
                            </div>
                          )}
                          {m.type === 'document' && (
                            <div className="mb-1.5 flex items-center gap-2 rounded-xl bg-black/10 px-3 py-2 text-xs font-bold">
                              <FileText className="h-4 w-4" /> {m.mediaName || 'Document.pdf'}
                            </div>
                          )}

                          <p className="text-xs leading-relaxed">{m.body}</p>

                          {m.type === 'poll' && m.pollOptions && (
                            <div className="mt-2.5 space-y-1.5">
                              {m.pollOptions.map((opt) => (
                                <button
                                  key={opt.id}
                                  onClick={() => onVotePoll(m.id, opt.id)}
                                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                    isMe
                                      ? 'bg-white/15 hover:bg-white/25'
                                      : 'bg-[#F7F7F5] hover:bg-[#E4ECE7]'
                                  }`}
                                >
                                  <span>{opt.label}</span>
                                  <span>{opt.votes} votes</span>
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Reactions + Reply + Pin actions */}
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {Object.entries(m.reactions).map(([em, count]) => (
                              <button
                                key={em}
                                onClick={() => onReactMessage(m.id, em)}
                                className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold"
                              >
                                {em} {count}
                              </button>
                            ))}
                            <button
                              onClick={() => onReactMessage(m.id, '👍')}
                              className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] opacity-70 hover:opacity-100"
                              title="React"
                            >
                              <Smile className="h-3 w-3 inline" />
                            </button>
                            <button
                              onClick={() => setReplyTo(m)}
                              className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] opacity-70 hover:opacity-100"
                              title="Reply"
                            >
                              <Reply className="h-3 w-3 inline" />
                            </button>
                            <button
                              onClick={() => onTogglePin(m.id)}
                              className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] opacity-70 hover:opacity-100"
                              title="Pin message"
                            >
                              <Pin className="h-3 w-3 inline" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Poll Builder Modal-bar */}
              {showPollForm && (
                <div className="border-t border-neutral-200 bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">Create Community Poll</span>
                    <button onClick={() => setShowPollForm(false)}>
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={pollOpt1}
                      onChange={(e) => setPollOpt1(e.target.value)}
                      placeholder="Option 1"
                      className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      value={pollOpt2}
                      onChange={(e) => setPollOpt2(e.target.value)}
                      placeholder="Option 2"
                      className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                  <button
                    onClick={handleCreatePoll}
                    className="rounded-full bg-[#4F6D5F] px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Post Poll
                  </button>
                </div>
              )}

              {/* Composer */}
              {activeGroup.isAnnouncementOnly ? (
                <div className="border-t border-neutral-200 bg-white px-5 py-3 text-center text-xs font-semibold text-neutral-400">
                  Only Group Admins can post in this announcement group.
                </div>
              ) : (
                <div className="border-t border-neutral-200 bg-white p-3">
                  {replyTo && (
                    <div className="mb-2 flex items-center justify-between rounded-xl bg-[#EEEDE8] px-3 py-1.5 text-xs">
                      <span className="truncate">Replying to: {replyTo.body}</span>
                      <button onClick={() => setReplyTo(null)}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <label
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#EEEDE8] text-neutral-600 hover:bg-neutral-200"
                      title="Share Image"
                    >
                      <ImageIcon className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f && activeGroup) {
                            onSendMessage({
                              groupId: activeGroup.id,
                              senderName: store.ownerName,
                              senderShopName: store.name,
                              type: 'image',
                              body: `Shared photo: ${f.name}`,
                              mediaName: f.name,
                            });
                          }
                        }}
                      />
                    </label>
                    <label
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#EEEDE8] text-neutral-600 hover:bg-neutral-200"
                      title="Share Document"
                    >
                      <FileText className="h-4 w-4" />
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f && activeGroup) {
                            onSendMessage({
                              groupId: activeGroup.id,
                              senderName: store.ownerName,
                              senderShopName: store.name,
                              type: 'document',
                              body: `Shared document: ${f.name}`,
                              mediaName: f.name,
                            });
                          }
                        }}
                      />
                    </label>
                    <button
                      onClick={() => setShowPollForm((s) => !s)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEEDE8] text-neutral-600 hover:bg-neutral-200"
                      title="Create Poll"
                    >
                      <BarChart2 className="h-4 w-4" />
                    </button>

                    <input
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSend();
                      }}
                      placeholder={`Message ${activeGroup.name}...`}
                      className="flex-1 rounded-full bg-[#F7F7F5] px-4 py-2 text-xs font-medium focus:outline-none"
                    />
                    <button
                      onClick={handleSend}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4F6D5F] text-white hover:brightness-95"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-xs text-neutral-500">
              No groups assigned to your industry yet.
            </div>
          )}
        </main>

        {/* RIGHT DRAWER: Member List */}
        {showMembers && activeGroup && (
          <aside className="w-64 shrink-0 border-l border-neutral-200 bg-white p-4 overflow-y-auto">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                Members
              </h3>
              <button onClick={() => setShowMembers(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {groupMembers.length === 0 ? (
                <p className="text-xs text-neutral-400">You are the first verified member here.</p>
              ) : (
                groupMembers.map((mem) => (
                  <div key={mem.id} className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold">{mem.name}</p>
                      <p className="text-[10px] text-neutral-400">{mem.shopName}</p>
                    </div>
                    <span className="rounded-full bg-[#E4ECE7] px-2 py-0.5 text-[9px] font-bold text-[#4F6D5F] uppercase">
                      {mem.role}
                    </span>
                  </div>
                ))
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
