import Message from './Message';
import Loading from './Loading';
import EmptyState from './EmptyState';
import ChatInput from './ChatInput';
import useAutoScroll from '../hooks/useAutoScroll';

export default function ChatWindow({
  messages,
  isLoading,
  error,
  onSend,
  onSendPrompt,
}) {
  const { containerRef } = useAutoScroll([messages, isLoading]);

  const hasMessages = messages.length > 0;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Messages area */}
      <div
        ref={containerRef}
        className="custom-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {hasMessages ? (
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.map((msg) => (
              <Message key={msg.id} message={msg} />
            ))}

            {isLoading && <Loading />}

            {error && (
              <div className="mx-auto max-w-md animate-fade-in rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-center text-sm text-red-400">
                {error}
              </div>
            )}
          </div>
        ) : (
          <EmptyState onSendPrompt={onSendPrompt} />
        )}
      </div>

      {/* Input area */}
      <ChatInput onSend={onSend} isLoading={isLoading} />
    </div>
  );
}
