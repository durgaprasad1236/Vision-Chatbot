import { useState, useRef } from 'react';
import { Plus, Search, Trash2, X, Check, Pencil } from 'lucide-react';

function formatRelativeTime(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(conversation.title);
  const inputRef = useRef(null);

  function startEditing(e) {
    e.stopPropagation();
    setEditTitle(conversation.title);
    setIsEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  function saveTitle() {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== conversation.title) {
      onRename(conversation.id, trimmed);
    }
    setIsEditing(false);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveTitle();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
      setEditTitle(conversation.title);
    }
  }

  return (
    <div
      onClick={() => onSelect(conversation.id)}
      className={`group relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-base ${
        isActive
          ? 'bg-brand-600/15 text-brand-300'
          : 'text-surface-400 hover:bg-surface-800/60 hover:text-surface-200'
      }`}
    >
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <div className="flex items-center gap-1.5">
            <input
              ref={inputRef}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={handleKeyDown}
              className="w-full rounded-md bg-surface-800 px-2 py-0.5 text-sm text-surface-100 outline-none ring-1 ring-brand-500/50 focus:ring-brand-500"
              maxLength={100}
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                saveTitle();
              }}
              className="rounded p-0.5 text-emerald-400 hover:bg-emerald-400/10"
            >
              <Check size={14} />
            </button>
          </div>
        ) : (
          <>
            <p className="truncate text-sm font-medium">{conversation.title}</p>
            <p className="mt-0.5 text-xs text-surface-500">
              {formatRelativeTime(conversation.updated_at)}
            </p>
          </>
        )}
      </div>

      {!isEditing && (
        <div className="flex items-center gap-0.5 opacity-0 transition-base group-hover:opacity-100">
          <button
            onClick={startEditing}
            className="rounded-md p-1.5 text-surface-500 hover:bg-surface-700 hover:text-surface-300"
            aria-label="Rename conversation"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(conversation.id);
            }}
            className="rounded-md p-1.5 text-surface-500 hover:bg-red-500/10 hover:text-red-400"
            aria-label="Delete conversation"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  conversations,
  activeId,
  isOpen,
  onClose,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onSearch,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  function handleSearch(e) {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
  }

  function clearSearch() {
    setSearchQuery('');
    onSearch('');
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`glass-strong fixed left-0 top-0 z-50 flex h-full w-72 flex-col transition-transform duration-300 md:relative md:z-auto md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-700/50 px-4 py-4">
          <h2 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">
            Chats
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-800 hover:text-surface-200 md:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="px-3 pt-3">
          <button
            id="new-chat-btn"
            onClick={onNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-brand-600/20 transition-base hover:from-brand-500 hover:to-brand-400 hover:shadow-brand-500/30 active:scale-[0.98]"
          >
            <Plus size={18} />
            New Chat
          </button>
        </div>

        {/* Search */}
        <div className="px-3 pt-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500"
            />
            <input
              id="search-conversations"
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={handleSearch}
              className="w-full rounded-lg bg-surface-800/60 py-2 pl-9 pr-8 text-sm text-surface-200 placeholder-surface-500 outline-none ring-1 ring-surface-700/50 transition-base focus:ring-brand-500/50"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-surface-500 hover:text-surface-300"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Conversation List */}
        <div className="custom-scrollbar mt-2 flex-1 overflow-y-auto px-3 py-2">
          {conversations.length === 0 ? (
            <div className="mt-8 text-center">
              <p className="text-sm text-surface-500">
                {searchQuery ? 'No matching conversations' : 'No conversations yet'}
              </p>
              {!searchQuery && (
                <p className="mt-1 text-xs text-surface-600">
                  Start a new chat to begin
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={conv.id === activeId}
                  onSelect={onSelectConversation}
                  onDelete={onDeleteConversation}
                  onRename={onRenameConversation}
                />
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
