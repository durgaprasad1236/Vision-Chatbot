import { Sparkles } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex gap-3 animate-fade-in">
      {/* AI Avatar */}
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-surface-700 shadow-md shadow-surface-900/30">
        <Sparkles size={15} className="text-brand-400" />
      </div>

      {/* Typing bubble */}
      <div className="glass flex items-center gap-1.5 rounded-2xl px-5 py-4">
        <span
          className="h-2 w-2 rounded-full bg-brand-400 animate-pulse-dot"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="h-2 w-2 rounded-full bg-brand-400 animate-pulse-dot"
          style={{ animationDelay: '200ms' }}
        />
        <span
          className="h-2 w-2 rounded-full bg-brand-400 animate-pulse-dot"
          style={{ animationDelay: '400ms' }}
        />
      </div>
    </div>
  );
}
