"use client";

import { useState, useCallback, useEffect } from "react";

export interface ChatUser {
  id: string;
  name: string;
  profile_picture_url?: string | null;
  occupation?: string | null;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  timestamp: string;
  is_read?: boolean;
}

export interface ConversationSummary {
  id: string;
  otherUser: ChatUser;
  lastMessage: ChatMessage | null;
  unreadCount: number;
  matchId: string | null;
  matchScore: number | null;
  last_message_timestamp: string;
}

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(
    async (silent = false) => {
      if (!conversationId) {
        setMessages([]);
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/conversations/${conversationId}/messages`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          throw new Error("Failed to load messages");
        }
        const data = await res.json();
        setMessages(data.messages || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load messages");
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [conversationId]
  );

  useEffect(() => {
    let cancelled = false;
    if (!conversationId) {
      return;
    }

    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/conversations/${conversationId}/messages`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed to load messages");
        const data = await res.json();
        if (!cancelled) {
          setMessages(data.messages || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load messages"
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  const appendMessage = useCallback((incoming: ChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === incoming.id)) return prev;
      return [...prev, incoming];
    });
  }, []);

  const sendMessage = useCallback(
    async (content: string): Promise<ChatMessage | null> => {
      const trimmed = content.trim();
      if (!trimmed || !conversationId) return null;

      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send message");
      }

      const data = await res.json();
      const saved: ChatMessage = data.message;
      appendMessage(saved);
      return saved;
    },
    [conversationId, appendMessage]
  );

  return {
    messages,
    setMessages,
    isLoading,
    error,
    fetchMessages,
    appendMessage,
    sendMessage,
  };
}
