import { Sparkles, Code, BookOpen, Lightbulb } from 'lucide-react';

const STARTER_PROMPTS = [
  {
    icon: Code,
    label: 'Write Code',
    prompt: 'Write a Python function that reverses a linked list',
  },
  {
    icon: BookOpen,
    label: 'Explain a Concept',
    prompt: 'Explain how JavaScript closures work with examples',
  },
  {
    icon: Lightbulb,
    label: 'Get Ideas',
    prompt: 'Suggest 5 creative project ideas for a portfolio',
  },
];

export default function EmptyState({ onSendPrompt }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 animate-fade-in">
      {/* Logo */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-2xl shadow-brand-500/25">
        <Sparkles size={28} className="text-white" />
      </div>

      {/* Heading */}
      <h2 className="mb-1 text-3xl font-bold text-surface-100">
        Welcome to Vision
      </h2>
      <p className="mb-3 text-base font-medium text-brand-400">
        Your Intelligent AI Assistant
      </p>
      <p className="mb-10 max-w-lg text-center text-sm text-surface-400 leading-relaxed">
        I'm here to answer your questions, explain concepts, help with coding,
        generate ideas, and assist you with everyday tasks.
        <br />
        <span className="mt-2 block text-surface-300 font-medium">
          How can I help you today?
        </span>
      </p>

      {/* Starter Prompts */}
      <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
        {STARTER_PROMPTS.map(({ icon: Icon, label, prompt }) => (
          <button
            key={label}
            onClick={() => onSendPrompt(prompt)}
            className="glass group flex flex-col items-start gap-3 rounded-xl p-4 text-left transition-base hover:bg-surface-700/50 hover:shadow-lg hover:shadow-brand-500/5 active:scale-[0.98]"
          >
            <div className="rounded-lg bg-brand-500/10 p-2 text-brand-400 transition-base group-hover:bg-brand-500/20">
              <Icon size={18} />
            </div>
            <div>
              <p className="text-sm font-medium text-surface-200">{label}</p>
              <p className="mt-1 text-xs text-surface-500 line-clamp-2">
                {prompt}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
