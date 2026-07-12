import { useState, useCallback, useEffect } from 'react';
import * as api from '../services/api';

export default function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.getConversations();
      setConversations(response.data.conversations || []);
    } catch {
      // Silently fail — sidebar just shows empty list
      setConversations([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = useCallback(async () => {
    const response = await api.createChat();
    const newConversation = response.data.conversation;
    setConversations((prev) => [newConversation, ...prev]);
    return newConversation;
  }, []);

  const rename = useCallback(async (id, title) => {
    const response = await api.renameConversation(id, title);
    const updated = response.data.conversation;

    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updated : c))
    );

    return updated;
  }, []);

  const remove = useCallback(async (id) => {
    await api.deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const search = useCallback(async (query) => {
    if (!query.trim()) {
      return fetch();
    }

    try {
      const response = await api.getConversations(query);
      setConversations(response.data.conversations || []);
    } catch {
      // Keep current list on search failure
    }
  }, [fetch]);

  // Refresh a single conversation's metadata after sending a message
  const refresh = useCallback(async (conversationId) => {
    try {
      const response = await api.getConversation(conversationId);
      const updated = response.data.conversation;

      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== conversationId);
        return [updated, ...filtered]; // Move to top (most recent)
      });
    } catch {
      // Ignore — the full list will refresh eventually
    }
  }, []);

  // Load conversations on mount
  useEffect(() => {
    fetch();
  }, [fetch]);

  return {
    conversations,
    isLoading,
    fetch,
    create,
    rename,
    remove,
    search,
    refresh,
  };
}
