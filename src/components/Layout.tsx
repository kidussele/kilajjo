import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  LineChart,
  ShieldCheck,
  Calculator,
  Award,
  CandlestickChart,
  CalendarDays,
  Brain,
  ListChecks,
  History,
  Wallet,
  RefreshCw,
  Upload,
  FileSpreadsheet,
  Settings,
  Bell,
  Sun,
  Moon,
  Plus,
  ChevronDown,
  Menu,
  X,
  Check,
  Home,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewId } from '../types';
import { Avatar } from './Avatar';
import { BuilderLogo } from './BuilderLogo';

interface NavGroup {
  label: string;
  items: { id: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { id: 'home', label: 'Home Page', icon: Home },
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'journal', label: 'Trade Journal', icon: BookOpen },
      { id: 'analytics', label: 'Analytics', icon: LineChart },
      { id: 'risk', label: 'Risk Desk', icon: ShieldCheck },
      { id: 'calculator', label: 'Lot Calculator', icon: Calculator },
    ],
  },
  {
    label: 'Prop & Edge',
    items: [
      { id: 'prop-firms', label: 'Prop Firms', icon: Award },
      { id: 'strategies', label: 'Strategies', icon: CandlestickChart },
      { id: 'calendar', label: 'Calendar', icon: CalendarDays },
      { id: 'psychology', label: 'Psychology', icon: Brain },
      { id: 'checklist', label: 'Pre-Trade Checklist', icon: ListChecks },
    ],
  },
  {
    label: 'Lab & Bridge',
    items: [
      { id: 'backtesting', label: 'Backtesting Lab', icon: History },
      { id: 'accounts', label: 'Trading Accounts', icon: Wallet },
      { id: 'mt5-sync', label: 'MT5 Sync Bridge', icon: RefreshCw },
      { id: 'csv-import', label: 'CSV Import', icon: Upload },
      { id: 'reports', label: 'Reports & Export', icon: FileSpreadsheet },
      { id: 'settings', label: 'Profile & Settings', icon: Settings },
    ],
  },
];

const VIEW_TITLES: Record<ViewId, string> = {
  home: 'Home',
  overview: 'Overview Dashboard',
  journal: 'Trade Journal',
  'trade-detail': 'Trade Details',
  analytics: 'Performance Analytics',
  risk: 'Risk Desk',
  calculator: 'Position Size Calculator',
  'prop-firms': 'Prop Firm Manager',
  'prop-detail': 'Challenge Details',
  strategies: 'ICT Strategies',
  'strategy-detail': 'Strategy Performance',
  psychology: 'Trading Psychology',
  checklist: 'Pre-Trade Checklist',
  calendar: 'Trading Calendar',
  backtesting: 'Backtesting Lab',
  'backtest-detail': 'Backtesting Project',
  accounts: 'Trading Accounts',
  'mt5-sync': 'MT5 Sync Bridge',
  'csv-import': 'CSV Trade Import',
  reports: 'Reports & Export',
  notifications: 'Notifications',
  settings: 'Profile & Settings',
};

const MORE_DRAWER_ITEMS: { id: ViewId; label: string; icon: React.ComponentType<{ className?: string }>; accent?: string }[] = [
  { id: 'strategies', label: 'Strategies', icon: CandlestickChart, accent: 'text-blue-accent' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, accent: 'text-emerald-accent' },
  { id: 'prop-firms', label: 'Prop Firms', icon: Award, accent: 'text-blue-accent' },
  { id: 'psychology', label: 'Psychology', icon: Brain, accent: 'text-emerald-accent' },
  { id: 'checklist', label: 'Checklist', icon: ListChecks, accent: 'text-blue-accent' },
  { id: 'calculator', label: 'Lot Calc', icon: Calculator, accent: 'text-emerald-accent' },
  { id: 'backtesting', label: 'Backtesting', icon: History },
  { id: 'accounts', label: 'Accounts', icon: Wallet },
  { id: 'mt5-sync', label: 'MT5 Bridge', icon: RefreshCw },
  { id: 'csv-import', label: 'CSV Import', icon: Upload },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'home', label: 'Home Page', icon: Home, accent: 'text-emerald-accent' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activeView,
    setActiveView,
    activeAccount,
    setActiveAccountId,
    unreadCount,
    toggleTheme,
    openNewTradeModal,
    toastMessage,
  } = useApp();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isNavItemActive = (id: ViewId) => {
    if (activeView === id) return true;
    if (id === 'journal' && activeView === 'trade-detail') return true;
    if (id === 'strategies' && activeView === 'strategy-detail') return true;
    if (id === 'prop-firms' && activeView === 'prop-detail') return true;
    if (id === 'backtesting' && activeView === 'backtest-detail') return true;
    return false;
  };

  const badgeTone = (type: string) => {
    if (type === 'PROP FIRM') return 'bg-blue-soft text-on-blue-soft';
    if (type === 'LIVE') return 'bg-emerald-soft text-on-emerald-soft';
    return 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant';
  };

  return (
    <div className="relative z-10 min-h-screen bg-transparent text-light-on-surface dark:text-dark-on-surface flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] shrink-0 border-r border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low/86 dark:bg-dark-surface-container-low/84 sticky top-0 h-screen overflow-y-auto">
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-accent text-on-emerald-accent flex items-center justify-center font-display font-bold text-base">
              K
            </div>
            <div>
              <div className="font-display font-bold text-base tracking-tight leading-none">
                KILAJJO
              </div>
              <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Institutional Desk
              </div>
            </div>
          </button>
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-soft text-on-emerald-soft font-medium">
            PRO
          </span>
        </div>

        <nav aria-label="Sidebar navigation" className="flex-1 px-3 py-4 flex flex-col gap-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <div className="px-2.5 pb-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {group.label}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-soft/70 text-emerald-accent dark:bg-emerald-soft dark:text-on-emerald-soft'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors text-left"
          >
            <Avatar name={state.settings.name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">{state.settings.name}</div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {state.settings.tier} · Dec 01
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-light-surface/84 dark:bg-dark-surface/82 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80 px-4 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Left Zone: Greeting on mobile / Section title on desktop */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveView('settings')}
                  className="lg:hidden"
                  aria-label="Open profile"
                >
                  <Avatar name={state.settings.name} size="sm" />
                </button>
                <div>
                  <div className="lg:hidden font-display font-semibold text-sm leading-tight">
                    Good evening, {state.settings.name.split(' ')[0]}
                  </div>
                  <div className="hidden lg:block font-display font-semibold text-lg leading-tight">
                    {VIEW_TITLES[activeView]}
                  </div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    KILAJJO · Dec 01, 2026
                  </div>
                </div>
              </div>

              {/* Mobile-only utility icons */}
              <div className="flex sm:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle color theme"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('notifications')}
                  aria-label="Notifications"
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-accent text-on-emerald-accent text-[10px] font-mono font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Right Zone: Account Switcher + Desktop Controls + Trade CTA */}
            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              {/* Account Selector */}
              <div className="relative flex-1 sm:flex-none sm:min-w-[260px]" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${badgeTone(
                        activeAccount.type
                      )}`}
                    >
                      {activeAccount.type}
                    </span>
                    <span className="font-semibold text-sm truncate">{activeAccount.name}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline shadow-xl z-40 overflow-hidden">
                    <div className="px-3 py-2 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant border-b border-light-outline-variant dark:border-dark-outline-variant">
                      Switch Active Account
                    </div>
                    <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                      {state.accounts.map((acc) => {
                        const selected = acc.id === activeAccount.id;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => {
                              setActiveAccountId(acc.id);
                              setAccountMenuOpen(false);
                            }}
                            className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${badgeTone(
                                    acc.type
                                  )}`}
                                >
                                  {acc.type}
                                </span>
                                <span className="text-sm font-semibold truncate">{acc.name}</span>
                              </div>
                              <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                                {acc.symbol}
                                {acc.equity.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </div>
                            </div>
                            {selected && <Check className="w-4 h-4 text-emerald-accent shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setActiveView('accounts');
                      }}
                      className="w-full px-3 py-2.5 text-xs font-semibold text-blue-accent bg-light-surface-container dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant hover:underline text-center"
                    >
                      Manage Trading Accounts
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={openNewTradeModal}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90 transition-opacity shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Log Trade</span>
              </button>

              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle color theme"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('notifications')}
                  aria-label="Notifications"
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-accent text-on-emerald-accent text-[10px] font-mono font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 lg:px-8 pt-5 lg:pt-6 flex flex-col">
          <div className="max-w-7xl mx-auto w-full flex-1">{children}</div>

          <footer className="max-w-7xl mx-auto w-full mt-10 pt-5 pb-4 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <div>KILAJO Institutional Desk · 2026</div>
            <BuilderLogo size="sm" />
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 tabs) */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-low/92 dark:bg-dark-surface-container-low/92 border-t border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 items-center h-16 px-1">
          {[
            { id: 'overview' as ViewId, label: 'Overview', icon: LayoutDashboard },
            { id: 'journal' as ViewId, label: 'Journal', icon: BookOpen },
            { id: 'analytics' as ViewId, label: 'Analytics', icon: LineChart },
            { id: 'risk' as ViewId, label: 'Risk', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = isNavItemActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 h-full transition-colors ${
                  active
                    ? 'text-emerald-accent'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-1 h-full text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[11px] font-semibold">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Drawer */}
      {moreDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-dark-surface/80 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Secondary navigation"
          onClick={() => setMoreDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-2xl bg-light-surface-container dark:bg-dark-surface-container border-t border-light-outline dark:border-dark-outline p-5 flex flex-col gap-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">More Modules</h3>
              <button
                type="button"
                onClick={() => setMoreDrawerOpen(false)}
                aria-label="Close menu"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {MORE_DRAWER_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveView(item.id);
                      setMoreDrawerOpen(false);
                    }}
                    className="flex items-center gap-2.5 p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        item.accent || 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-50 px-4 py-2.5 rounded-lg bg-dark-surface-container-high text-dark-on-surface border border-emerald-accent/40 shadow-lg text-sm font-medium flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-accent" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
