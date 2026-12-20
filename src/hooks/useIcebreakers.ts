"use client";

import { useState, useCallback } from "react";

interface UseIcebreakersProps {
  currentUserId?: string;
  targetUserId: string;
  conversationId?: string;
  matchId?: string;
}

export function useIcebreakers({
  targetUserId,
  conversationId,
  matchId,
}: UseIcebreakersProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [provider, setProvider] = useState<string | null>(null);
  const [basedOn, setBasedOn] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchIcebreakers = useCallback(async () => {
    if (!targetUserId) return;

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/icebreaker/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId,
          ...(conversationId ? { conversationId } : {}),
          ...(matchId ? { matchId } : {}),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to fetch icebreakers");
      }

      const data = await response.json();
      setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      setProvider(data.provider || null);
      setBasedOn(Array.isArray(data.basedOn) ? data.basedOn : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch icebreakers"
      );
    } finally {
      setIsLoading(false);
    }
  }, [targetUserId, conversationId, matchId]);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setProvider(null);
    setBasedOn([]);
    setError(null);
  }, []);

  return {
    suggestions,
    provider,
    basedOn,
    isLoading,
    error,
    fetchIcebreakers,
    clearSuggestions,
  };
}
