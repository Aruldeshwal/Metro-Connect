"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useIcebreakers } from "@/hooks/useIcebreakers";
import { useSmartReplies } from "@/hooks/useSmartReplies";
import { useRealtimeChat } from "@/hooks/useRealtimeChat";
import {
  useMessages,
  type ChatMessage,
  type ConversationSummary,
} from "@/hooks/useMessages";
import AppNavbar from "@/components/shared/AppNavbar";
import { toast, Toaster } from "sonner";
import {
  FiSend,
  FiZap,
  FiRefreshCw,
  FiMessageCircle,
  FiSearch,
  FiChevronLeft,
  FiUsers,
  FiUser,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";

function formatRelativeTime(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "now";
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function ChatWorkspace() {
  const { user, isLoaded } = useUser();
  const searchParams = useSearchParams();

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showMobileList, setShowMobileList] = useState(true);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const handledTargetRef = useRef<string | null>(null);

  // Load conversations and resolve initial selection (?userId= or ?conversationId=)
  useEffect(() => {
    if (!isLoaded || !user) return;
    let cancelled = false;
    const controller = new AbortController();

    const paramConvId = searchParams.get("conversationId");
    const paramUserId = searchParams.get("userId");
    const paramDraft = searchParams.get("draft");

    (async () => {
      try {
        const res = await fetch("/api/conversations", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = res.ok ? await res.json() : { conversations: [] };
        let list: ConversationSummary[] = data.conversations || [];

        if (cancelled) return;

        if (paramUserId && handledTargetRef.current !== paramUserId) {
          handledTargetRef.current = paramUserId;
          const createRes = await fetch("/api/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetUserId: paramUserId }),
            signal: controller.signal,
          });
          if (createRes.ok) {
            const createData = await createRes.json();
            const newConv: ConversationSummary = createData.conversation;
            if (!list.some((c) => c.id === newConv.id)) {
              list = [newConv, ...list];
            }
            if (!cancelled) {
              setConversations(list);
              setSelectedId(newConv.id);
              setShowMobileList(false);
              if (paramDraft) setInput(paramDraft);
              window.history.replaceState(
                null,
                "",
                `/chat?conversationId=${newConv.id}`
              );
            }
            return;
          } else {
            const err = await createRes.json().catch(() => ({}));
            toast.error(err.error || "Could not open conversation");
          }
        }

        setConversations(list);
        if (paramDraft) setInput(paramDraft);
        if (paramConvId && list.some((c) => c.id === paramConvId)) {
          setSelectedId(paramConvId);
          setShowMobileList(false);
        } else if (list.length > 0) {
          setSelectedId((prev) => prev ?? list[0].id);
        }
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        console.error("Failed to fetch conversations:", err);
      } finally {
        if (!cancelled) setIsLoadingConversations(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isLoaded, user, searchParams]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId) || null,
    [conversations, selectedId]
  );

  const {
    messages,
    isLoading: isMessagesLoading,
    fetchMessages,
    appendMessage,
    sendMessage: persistMessage,
  } = useMessages(selectedId);

  const handleIncoming = useCallback(
    (msg: ChatMessage) => {
      if (msg.conversation_id === selectedId) {
        appendMessage(msg);
      }
      setConversations((prev) =>
        prev
          .map((c) =>
            c.id === msg.conversation_id
              ? {
                  ...c,
                  lastMessage: msg,
                  last_message_timestamp: msg.timestamp,
                  unreadCount:
                    c.id === selectedId || msg.sender_id === user?.id
                      ? 0
                      : c.unreadCount + 1,
                }
              : c
          )
          .sort(
            (a, b) =>
              new Date(b.last_message_timestamp).getTime() -
              new Date(a.last_message_timestamp).getTime()
          )
      );
    },
    [selectedId, appendMessage, user?.id]
  );

  const { isConnected, broadcastMessage } = useRealtimeChat(
    selectedId,
    handleIncoming
  );

  // Automatic fallback polling when Socket.io server isn't running
  useEffect(() => {
    if (!selectedId || isConnected) return;
    const interval = setInterval(() => {
      fetchMessages(true);
    }, 4500);
    return () => clearInterval(interval);
  }, [selectedId, isConnected, fetchMessages]);

  const chatContext = useMemo(
    () => ({
      currentUserId: user?.id || "",
      targetUserId: activeConversation?.otherUser.id || "",
      conversationId: selectedId || "",
      matchId: activeConversation?.matchId || "",
    }),
    [user?.id, activeConversation, selectedId]
  );

  const {
    suggestions: icebreakers,
    basedOn: icebreakerSignals,
    isLoading: isIcebreakersLoading,
    fetchIcebreakers,
    clearSuggestions: clearIcebreakers,
  } = useIcebreakers(chatContext);
  const {
    replies: smartReplies,
    isLoading: isSmartRepliesLoading,
    fetchSmartReplies,
  } = useSmartReplies(chatContext);

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedId]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || !selectedId || isSending) return;

    setIsSending(true);
    try {
      const saved = await persistMessage(text);
      if (!textToSend) setInput("");
      if (saved) {
        broadcastMessage(saved);
        setConversations((prev) =>
          prev
            .map((c) =>
              c.id === selectedId
                ? {
                    ...c,
                    lastMessage: saved,
                    last_message_timestamp: saved.timestamp,
                    unreadCount: 0,
                  }
                : c
            )
            .sort(
              (a, b) =>
                new Date(b.last_message_timestamp).getTime() -
                new Date(a.last_message_timestamp).getTime()
            )
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send message"
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleGenerateIcebreakers = async () => {
    if (!chatContext.targetUserId) return;
    await fetchIcebreakers();
  };

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) =>
      c.otherUser.name.toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  const allSuggestions = [...icebreakers, ...smartReplies].filter(Boolean);
  const isAnyLoading = isIcebreakersLoading || isSmartRepliesLoading;

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center metro-ambient-bg">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-amber-400/25 border-t-amber-400" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0b1120] text-slate-50">
      <Toaster position="top-center" richColors />
      <AppNavbar />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <aside
          className={`${
            showMobileList ? "flex w-full" : "hidden"
          } shrink-0 flex-col border-r border-slate-400/15 bg-[#0e1629] md:flex md:w-80 lg:w-96`}
        >
          <div className="border-b border-slate-400/15 p-5">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-extrabold text-slate-50">Messages</h1>
              <span
                title={
                  isConnected
                    ? "Live socket connected"
                    : "Auto-sync active (database persistence)"
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  isConnected
                    ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                    : "border-blue-400/25 bg-blue-500/10 text-blue-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isConnected ? "bg-emerald-400" : "bg-blue-400"
                  }`}
                />
                {isConnected ? "Live" : "Synced"}
              </span>
            </div>
            <div className="relative mt-4">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                aria-label="Search conversations"
                className="w-full rounded-xl border border-slate-400/15 bg-[#0b1120] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400/60"
              />
            </div>
          </div>

          <div className="custom-scrollbar flex-1 space-y-1 overflow-y-auto p-2">
            {isLoadingConversations && (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 animate-pulse rounded-2xl bg-[#111a2e]"
                  />
                ))}
              </div>
            )}

            {!isLoadingConversations && filteredConversations.length === 0 && (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-400">
                  <FiUsers className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-slate-200">
                  {conversations.length === 0
                    ? "No conversations yet"
                    : "No matching chats"}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  {conversations.length === 0
                    ? "Connect with a fellow rider on your route to start chatting."
                    : "Try a different search term."}
                </p>
                {conversations.length === 0 && (
                  <Link href="/dashboard" className="mt-4 inline-block">
                    <Button
                      size="sm"
                      className="rounded-xl bg-amber-500 font-bold text-[#0b1120] hover:bg-amber-400"
                    >
                      Find Matches
                    </Button>
                  </Link>
                )}
              </div>
            )}

            {filteredConversations.map((conv) => {
              const isSelected = conv.id === selectedId;
              const avatar =
                conv.otherUser.profile_picture_url ||
                `https://placehold.co/100x100/${isSelected ? "f59e0b/0b1120" : "3b82f6/ffffff"}?text=${encodeURIComponent(conv.otherUser.name.charAt(0))}`;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(conv.id);
                    setShowMobileList(false);
                    clearIcebreakers();
                    setConversations((prev) =>
                      prev.map((c) =>
                        c.id === conv.id ? { ...c, unreadCount: 0 } : c
                      )
                    );
                  }}
                  className={`flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                    isSelected
                      ? "border border-amber-400/25 bg-amber-500/10"
                      : "border border-transparent hover:bg-white/5"
                  }`}
                >
                  <div className="relative shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={avatar}
                      alt={conv.otherUser.name}
                      className="h-11 w-11 rounded-full object-cover ring-2 ring-slate-400/15"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-100">
                        {conv.otherUser.name}
                      </h3>
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        {formatRelativeTime(conv.last_message_timestamp)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-slate-400">
                        {conv.lastMessage?.content || "Say hello to break the ice!"}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="shrink-0 rounded-full bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0b1120]">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CHAT AREA */}
        <section
          className={`${
            showMobileList ? "hidden md:flex" : "flex"
          } relative min-w-0 flex-1 flex-col metro-ambient-bg`}
        >
          {!activeConversation ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border border-amber-400/25 bg-amber-500/10 text-amber-400">
                <FiMessageCircle className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-bold text-slate-50">
                Your Metro Messages
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Select a conversation on the left, or head to your Dashboard to
                connect with commuters sharing your route.
              </p>
              <Link href="/dashboard" className="mt-6">
                <Button className="rounded-xl metro-cta-gradient px-6 font-bold text-[#0b1120]">
                  Explore Matches
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {/* TOP BAR */}
              <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-400/15 bg-[#0e1629]/80 px-4 backdrop-blur-xl sm:px-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowMobileList(true)}
                    aria-label="Back to conversations"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-400/15 bg-[#111a2e] text-slate-300 md:hidden"
                  >
                    <FiChevronLeft className="h-5 w-5" />
                  </button>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      activeConversation.otherUser.profile_picture_url ||
                      `https://placehold.co/100x100/f59e0b/0b1120?text=${encodeURIComponent(activeConversation.otherUser.name.charAt(0))}`
                    }
                    alt={activeConversation.otherUser.name}
                    className="h-11 w-11 rounded-full object-cover ring-2 ring-amber-400/30"
                  />

                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-slate-50">
                      {activeConversation.otherUser.name}
                    </h2>
                    <p className="truncate text-xs text-slate-400">
                      {activeConversation.otherUser.occupation || "Metro Commuter"}
                      {activeConversation.matchScore
                        ? ` · ${Math.round(activeConversation.matchScore)}% route match`
                        : ""}
                    </p>
                  </div>
                </div>

                <Link href={`/profile/${activeConversation.otherUser.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-xs"
                  >
                    <FiUser className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">View Profile</span>
                  </Button>
                </Link>
              </div>

              {/* MESSAGES */}
              <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6">
                {isMessagesLoading && messages.length === 0 && (
                  <div className="flex justify-center py-10">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-amber-400/25 border-t-amber-400" />
                  </div>
                )}

                {!isMessagesLoading && messages.length === 0 && (
                  <div className="mx-auto max-w-md rounded-3xl border border-slate-400/15 bg-[#111a2e]/75 p-6 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-400">
                      <FiZap className="h-5 w-5" />
                    </div>
                    <p className="text-base font-bold text-slate-50">
                      Break the ice with{" "}
                      {activeConversation.otherUser.name.split(" ")[0]}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-400">
                      Generate personalized conversation starters tailored from
                      their bio, interests, and shared metro route.
                    </p>
                    <Button
                      type="button"
                      onClick={handleGenerateIcebreakers}
                      disabled={isIcebreakersLoading}
                      className="mt-4 rounded-xl bg-amber-500 text-xs font-bold text-[#0b1120] hover:bg-amber-400"
                    >
                      <FiZap className="h-3.5 w-3.5" />
                      {isIcebreakersLoading
                        ? "Reading bio..."
                        : "Suggest Bio Icebreakers"}
                    </Button>
                  </div>
                )}

                {messages.map((message) => {
                  const isMe = message.sender_id === user?.id;
                  const time = new Date(message.timestamp).toLocaleTimeString(
                    [],
                    { hour: "2-digit", minute: "2-digit" }
                  );

                  return (
                    <div
                      key={message.id}
                      className={`flex ${
                        isMe ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-3 sm:max-w-[68%] ${
                          isMe
                            ? "rounded-br-md bg-amber-500 text-[#0b1120] shadow-md shadow-amber-500/15"
                            : "rounded-bl-md border border-slate-400/15 bg-[#111a2e]/90 text-slate-100"
                        }`}
                      >
                        <p className="text-[15px] leading-relaxed font-medium break-words">
                          {message.content}
                        </p>
                        <div
                          className={`mt-1.5 font-mono text-[11px] ${
                            isMe ? "text-[#0b1120]/70" : "text-slate-400"
                          }`}
                        >
                          {time}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div ref={bottomRef} />
              </div>

              {/* AI SUGGESTIONS */}
              {allSuggestions.length > 0 && !isAnyLoading && (
                <div className="border-t border-slate-400/10 bg-[#0e1629]/80 px-4 py-3 backdrop-blur-md sm:px-6">
                  {icebreakerSignals.length > 0 && icebreakers.length > 0 && (
                    <div className="mb-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Based on:
                      </span>
                      {icebreakerSignals.map((sig) => (
                        <span
                          key={sig}
                          className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300"
                        >
                          {sig}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="no-scrollbar flex shrink-0 items-center gap-2.5 overflow-x-auto">
                    {allSuggestions.map((suggestion, index) => {
                      const isSmartReply = smartReplies.includes(suggestion);
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleSend(suggestion)}
                          className={`group flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                            isSmartReply
                              ? "border-blue-400/25 bg-blue-500/10 text-blue-200 hover:bg-blue-500/20"
                              : "border-amber-400/25 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                          }`}
                        >
                          {isSmartReply ? (
                            <FiMessageCircle className="h-3.5 w-3.5 text-blue-400" />
                          ) : (
                            <FiZap className="h-3.5 w-3.5 text-amber-400" />
                          )}
                          {suggestion}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        if (messages.length > 0) fetchSmartReplies();
                        else handleGenerateIcebreakers();
                      }}
                      aria-label="Regenerate suggestions"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-400/15 bg-[#111a2e] text-slate-400 transition-colors hover:border-amber-400/40 hover:text-amber-400"
                    >
                      <FiRefreshCw size={13} />
                    </button>
                  </div>
                </div>
              )}

              {isAnyLoading && (
                <div className="flex shrink-0 gap-2.5 border-t border-slate-400/10 bg-[#0e1629]/80 px-4 py-3 sm:px-6">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-8 w-32 animate-pulse rounded-full border border-slate-400/15 bg-[#111a2e]"
                    />
                  ))}
                </div>
              )}

              {/* INPUT BAR */}
              <div className="shrink-0 border-t border-slate-400/15 bg-[#0e1629]/90 p-4 backdrop-blur-xl sm:px-6">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-400/15 bg-[#0b1120] px-4 py-2.5 transition-colors focus-within:border-amber-400/50">
                  <button
                    type="button"
                    onClick={
                      messages.length > 0
                        ? fetchSmartReplies
                        : handleGenerateIcebreakers
                    }
                    disabled={isAnyLoading}
                    className={`text-amber-400 transition-all duration-200 hover:text-amber-300 ${
                      isAnyLoading ? "animate-spin" : "hover:scale-110"
                    }`}
                    title={
                      messages.length > 0
                        ? "Suggest AI Smart Replies"
                        : "Get AI Icebreakers"
                    }
                    aria-label="Get AI suggestions"
                  >
                    <FiZap
                      size={20}
                      fill={allSuggestions.length > 0 ? "currentColor" : "none"}
                    />
                  </button>

                  <input
                    type="text"
                    placeholder="Type your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-50 placeholder:text-slate-500 outline-none sm:text-[15px]"
                  />

                  <button
                    type="button"
                    onClick={() => handleSend()}
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-[#0b1120] shadow-md shadow-amber-500/20 transition-all hover:bg-amber-400 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <FiSend size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center metro-ambient-bg">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-amber-400/25 border-t-amber-400" />
        </div>
      }
    >
      <ChatWorkspace />
    </Suspense>
  );
}
