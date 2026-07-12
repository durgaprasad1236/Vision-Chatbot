import { useState, useRef, useEffect } from 'react';
import { SendHorizontal } from 'lucide-react';

const MAX_CHARS = 4000;
const MAX_ROWS = 6;

export default function ChatInput({ onSend, isLoading }) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  const trimmed = message.trim();
  const canSend = trimmed.length > 0 && !isLoading;
  const charCount = trimmed.length;
  const nearLimit = charCount > MAX_CHARS * 0.9;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = 'auto';
    const lineHeight = 24;
    const maxHeight = lineHeight * MAX_ROWS;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [message]);

  function handleSubmit() {
    if (!canSend) return;
    if (charCount > MAX_CHARS) return;

    onSend(trimmed);
    setMessage('');

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="border-t border-surface-800/50 px-4 py-3 sm:px-6">
      <div className="glass mx-auto flex max-w-3xl items-end gap-2 rounded-2xl px-4 py-3">
        <textarea
          ref={textareaRef}
          id="chat-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          rows={1}
          disabled={isLoading}
          className="custom-scrollbar flex-1 resize-none bg-transparent text-sm text-surface-100 placeholder-surface-500 outline-none disabled:opacity-50"
          style={{ lineHeight: '24px' }}
        />

        <div className="flex flex-shrink-0 flex-col items-end gap-1">
          {nearLimit && (
            <span
              className={`text-[10px] ${
                charCount > MAX_CHARS ? 'text-red-400' : 'text-surface-500'
              }`}
            >
              {charCount}/{MAX_CHARS}
            </span>
          )}

          <button
            id="send-button"
            onClick={handleSubmit}
            disabled={!canSend || charCount > MAX_CHARS}
            className={`rounded-xl p-2.5 transition-base ${
              canSend
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/25 hover:bg-brand-500 active:scale-95'
                : 'bg-surface-700 text-surface-500 cursor-not-allowed'
            }`}
            aria-label="Send message"
          >
            <SendHorizontal size={18} />
          </button>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-surface-600">
        Press Enter to send · Shift + Enter for new line
      </p>
    </div>
  );
}
