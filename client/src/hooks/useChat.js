import { useState, useCallback, useRef } from 'react';
import * as api from '../services/api';

export default function useChat() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);

  // Guard against duplicate submissions
  const sendingRef = useRef(false);

  const loadConversation = useCallback(async (conversationId) => {
    try {
      setError(null);
      const response = await api.getConversation(conversationId);
      setActiveConversation(response.data.conversation);
      setMessages(response.data.messages || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const sendMessage = useCallback(
    async (conversationId, content) => {
      if (sendingRef.current) return null;
      sendingRef.current = true;
      setError(null);

      // Optimistic UI — show user message immediately
      const optimisticMessage = {
        id: `temp-${Date.now()}`,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMessage]);
      setIsLoading(true);

      try {
        const response = await api.sendMessage(conversationId, content);
        const { userMessage, aiMessage, conversation } = response.data;

        // Replace optimistic message with real one and append AI reply
        setMessages((prev) => {
          const withoutOptimistic = prev.filter((m) => m.id !== optimisticMessage.id);
          return [...withoutOptimistic, userMessage, aiMessage];
        });

        setActiveConversation(conversation);
        return response.data;
      } catch (err) {
        // Remove optimistic message on failure
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
        sendingRef.current = false;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setMessages([]);
    setActiveConversation(null);
    setError(null);
    setIsLoading(false);
    sendingRef.current = false;
  }, []);

  return {
    messages,
    isLoading,
    error,
    activeConversation,
    sendMessage,
    loadConversation,
    reset,
    setActiveConversation,
  };
}
