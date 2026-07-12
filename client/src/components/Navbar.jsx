import { Menu, Sparkles } from 'lucide-react';

export default function Navbar({ onToggleSidebar }) {
  return (
    <nav className="glass-strong sticky top-0 z-30 flex items-center justify-between px-4 py-3 md:px-6">
      <div className="flex items-center gap-3">
        <button
          id="sidebar-toggle"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-surface-400 transition-base hover:bg-surface-800 hover:text-surface-200 md:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-500/20">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-surface-100 leading-tight">
              Vision
            </h1>
            <p className="text-[10px] font-medium text-surface-500 tracking-wide">
              Think. Learn. Assist.
            </p>
          </div>
        </div>
      </div>


    </nav>
  );
}
