import { useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import Toast from '../components/Toast';
import useChat from '../hooks/useChat';
import useConversations from '../hooks/useConversations';
import useToast from '../hooks/useToast';

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const chat = useChat();
  const conversations = useConversations();
  const toast = useToast();

  const handleSelectConversation = useCallback(
    async (id) => {
      if (id === chat.activeConversation?.id) return;
      await chat.loadConversation(id);
      setSidebarOpen(false);
    },
    [chat]
  );

  const handleNewChat = useCallback(async () => {
    try {
      const conversation = await conversations.create();
      chat.reset();
      chat.setActiveConversation(conversation);
      setSidebarOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to create conversation.');
    }
  }, [conversations, chat, toast]);

  const handleSendMessage = useCallback(
    async (content) => {
      let conversationId = chat.activeConversation?.id;

      // Auto-create a conversation if none is active
      if (!conversationId) {
        try {
          const conversation = await conversations.create();
          chat.setActiveConversation(conversation);
          conversationId = conversation.id;
        } catch (err) {
          toast.error(err.message || 'Failed to create conversation.');
          return;
        }
      }

      try {
        await chat.sendMessage(conversationId, content);
        conversations.refresh(conversationId);
      } catch (err) {
        toast.error(err.message || 'Failed to send message.');
      }
    },
    [chat, conversations, toast]
  );

  const handleSendPrompt = useCallback(
    (prompt) => {
      handleSendMessage(prompt);
    },
    [handleSendMessage]
  );

  const handleDeleteConversation = useCallback(
    async (id) => {
      try {
        await conversations.remove(id);

        // If the deleted conversation was active, clear the chat
        if (chat.activeConversation?.id === id) {
          chat.reset();
        }

        toast.success('Conversation deleted.');
      } catch (err) {
        toast.error(err.message || 'Failed to delete conversation.');
      }
    },
    [conversations, chat, toast]
  );

  const handleRenameConversation = useCallback(
    async (id, title) => {
      try {
        const updated = await conversations.rename(id, title);

        if (chat.activeConversation?.id === id) {
          chat.setActiveConversation(updated);
        }

        toast.success('Conversation renamed.');
      } catch (err) {
        toast.error(err.message || 'Failed to rename conversation.');
      }
    },
    [conversations, chat, toast]
  );

  const handleSearchConversations = useCallback(
    (query) => {
      conversations.search(query);
    },
    [conversations]
  );

  return (
    <div className="flex h-screen flex-col bg-surface-950">
      <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          conversations={conversations.conversations}
          activeId={chat.activeConversation?.id}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          onSearch={handleSearchConversations}
        />

        <main className="flex flex-1 flex-col overflow-hidden">
          <ChatWindow
            messages={chat.messages}
            isLoading={chat.isLoading}
            error={chat.error}
            onSend={handleSendMessage}
            onSendPrompt={handleSendPrompt}
          />
        </main>
      </div>

      <Toast toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
