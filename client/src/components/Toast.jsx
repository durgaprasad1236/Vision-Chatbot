import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    text: 'text-emerald-400',
    icon: CheckCircle,
  },
  error: {
    bg: 'bg-red-500/10 border-red-500/20',
    text: 'text-red-400',
    icon: AlertCircle,
  },
  info: {
    bg: 'bg-brand-500/10 border-brand-500/20',
    text: 'text-brand-400',
    icon: Info,
  },
};

function ToastItem({ toast, onDismiss }) {
  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
  const Icon = style.icon;

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-lg animate-slide-up ${style.bg}`}
    >
      <Icon size={18} className={style.text} />
      <p className="flex-1 text-sm text-surface-200">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="rounded-md p-1 text-surface-500 transition-base hover:text-surface-300"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default function Toast({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
