"use client";

import { useEffect, useState, useCallback } from "react";
import { socket } from "@/lib/socket/socket";
import type { ChatMessage } from "@/hooks/useMessages";

export const useRealtimeChat = (
  conversationId: string | null,
  onIncomingMessage?: (message: ChatMessage) => void
) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!conversationId) return;

    function onConnect() {
      setIsConnected(true);
      socket.emit("join_conversation", conversationId);
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    function onConnectError() {
      setIsConnected(false);
    }

    function onNewMessage(message: ChatMessage) {
      if (onIncomingMessage) {
        onIncomingMessage(message);
      }
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("new_message", onNewMessage);

    if (!socket.connected) {
      socket.connect();
    } else {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("new_message", onNewMessage);
      if (socket.connected) {
        socket.emit("leave_conversation", conversationId);
      }
    };
  }, [conversationId, onIncomingMessage]);

  const broadcastMessage = useCallback((message: ChatMessage) => {
    if (socket.connected) {
      socket.emit("broadcast_message", message);
    }
  }, []);

  return {
    isConnected,
    broadcastMessage,
  };
};
