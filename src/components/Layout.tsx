import React, { useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import { NavSection } from '../types';
import { formatDisplayDate, getTodayIso } from '../data/storage';

interface LayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tracker', label: 'Daily Tracker', icon: Activity },
  { id: 'assessment', label: 'Nutrition Assessment', icon: ClipboardList },
  { id: 'research', label: 'Research Hub', icon: BookOpen },
  { id: 'reminders', label: 'Reminders', icon: Bell },
];

const SECTION_META: Record<
  NavSection,
  { title: string; primaryActionLabel?: string; primaryActionTarget?: NavSection }
> = {
  dashboard: {
    title: 'Dashboard',
    primaryActionLabel: 'Log Daily Entry',
    primaryActionTarget: 'tracker',
  },
  tracker: {
    title: 'Daily Tracker',
  },
  assessment: {
    title: 'Nutrition Assessment',
  },
  research: {
    title: 'Research Hub',
  },
  reminders: {
    title: 'Reminders',
  },
};

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onNavigate,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const meta = SECTION_META[activeSection];
  const todayLabel = formatDisplayDate(getTodayIso());

  const handleSelect = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-health-canvas text-health-ink flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 bg-health-surface border-r border-health-border z-20">
        <div className="h-16 px-6 flex items-center border-b border-health-border">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="text-left font-display text-[17px] font-bold tracking-tight text-health-ink hover:text-sage-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 rounded-sm"
          >
            Eatsharp Health
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
                  isActive
                    ? 'bg-sage-50 text-sage-700'
                    : 'text-health-muted hover:bg-health-canvas hover:text-health-ink'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-sage-600' : 'text-health-subtle'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-6 py-5 border-t border-health-border text-xs text-health-subtle leading-relaxed">
          <p className="font-medium text-health-muted">Local Prototype</p>
          <p className="mt-1">
            Entries and preferences stay in this browser. No account or external services required.
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-health-surface border-b border-health-border px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="font-display text-base font-bold tracking-tight text-health-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 rounded-sm"
        >
          Eatsharp Health
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-health-ink hover:bg-health-canvas transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 shrink-0"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-health-ink/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-health-surface h-full flex flex-col border-r border-health-border">
            <div className="h-14 px-5 flex items-center justify-between border-b border-health-border">
              <span className="font-display text-base font-bold tracking-tight text-health-ink whitespace-nowrap">
                Eatsharp Health
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-health-muted hover:bg-health-canvas hover:text-health-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-sage-50 text-sage-700'
                        : 'text-health-muted hover:bg-health-canvas hover:text-health-ink'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-sage-600' : 'text-health-subtle'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="px-5 py-4 border-t border-health-border text-xs text-health-subtle">
              <p className="font-medium text-health-muted">Local Prototype</p>
              <p className="mt-1">All entries are saved locally in your browser.</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex h-16 px-8 bg-health-surface border-b border-health-border items-center justify-between gap-8 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-health-subtle whitespace-nowrap">Eatsharp Health</span>
            <span className="text-health-border-strong" aria-hidden="true">/</span>
            <span className="font-medium text-health-ink truncate">{meta.title}</span>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <span className="text-xs font-mono tabular-nums text-health-muted whitespace-nowrap">
              {todayLabel}
            </span>
            {meta.primaryActionLabel && meta.primaryActionTarget && (
              <button
                type="button"
                onClick={() => handleSelect(meta.primaryActionTarget!)}
                className="px-4 py-2 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
              >
                {meta.primaryActionLabel}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>

        <footer className="mt-auto border-t border-health-border bg-health-surface/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-health-subtle">
            <p>Eatsharp Health · First-version local prototype</p>
            <p>Demonstration data only · Not medical advice</p>
          </div>
        </footer>
      </div>
    </div>
  );
};
