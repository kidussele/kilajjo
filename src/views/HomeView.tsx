import React from 'react';
import { ArrowRight, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPips, formatR } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';
import { BuilderLogo } from '../components/BuilderLogo';

export const HomeView: React.FC = () => {
  const {
    state,
    activeAccount,
    accountTrades,
    setActiveView,
    setActiveAccountId,
    openTradeDetail,
    toggleTheme,
  } = useApp();

  const sym = activeAccount.symbol;
  const previewTrades = accountTrades.slice(0, 3);
  const ftmo = state.propChallenges[0];
  const ftmoPct = ftmo ? Math.min(100, Math.round((ftmo.currentProfit / ftmo.profitTarget) * 100)) : 84;

  const enterWorkspace = (view: Parameters<typeof setActiveView>[0] = 'overview') => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchAccount = (accountId: string) => {
    setActiveAccountId(accountId);
    enterWorkspace('overview');
  };

  return (
    <div className="relative z-10 min-h-screen bg-transparent text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Top Bar: 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-light-surface/82 dark:bg-dark-surface/80 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display font-bold text-lg tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0"
          >
            KILAJO
          </a>

          <nav
            aria-label="Primary landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <a
              href="#capabilities"
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#prop-desk"
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Prop Desk
            </a>
            <a
              href="#proof"
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Edge Proof
            </a>
            <a
              href="#accounts"
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Accounts
            </a>
          </nav>

          <button
            type="button"
            onClick={() => enterWorkspace('overview')}
            className="px-4 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            Open Workspace
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {/* 1. Hero Section */}
        <section className="max-w-6xl mx-auto px-5 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <Reveal className="lg:col-span-7 flex flex-col justify-between gap-8" duration={1.1} distance={32}>
            <div className="flex flex-col gap-5">
              <p className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wide">
                Institutional Forex Journal · Prop Firm Guardrails · MT5 Bridge
              </p>

              <h1 className="font-display font-bold tracking-tight leading-[1.08] text-balance text-[clamp(2.25rem,4.1vw,3.75rem)] max-w-2xl">
                Precision trade journaling built for funded currency desks.
              </h1>

              <p className="text-base sm:text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed max-w-xl">
                Log Smart Money executions, track FTMO and live broker drawdown buffers in real
                time, and audit rule compliance before every session killzone.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => enterWorkspace('overview')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>Open Trading Desk</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => enterWorkspace('journal')}
                className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:text-emerald-accent transition-colors underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Inspect Trade Ledger
              </button>
            </div>
          </Reveal>

          {/* Live Interactive Terminal Snapshot */}
          <Reveal
            className="lg:col-span-5 flex"
            delay={0.18}
            duration={1.15}
            distance={36}
          >
            <aside className="w-full rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
              <div>
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeAccount.name} · {activeAccount.type}
                </div>
                <div className="font-display font-bold text-3xl font-mono tabular-nums mt-1">
                  {formatCurrency(activeAccount.equity, sym)}
                </div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Net Return
                </div>
                <div className="text-sm font-semibold text-emerald-accent mt-1">
                  +{activeAccount.pnlPct.toFixed(2)}%
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>Recent Executions</span>
                <span className="font-mono tabular-nums">Discipline {activeAccount.disciplineScore}/100</span>
              </div>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {previewTrades.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTradeDetail(t.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {t.pair} · {t.side}
                      </div>
                      <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {t.strategy} · {t.session}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div
                        className={`text-xs font-semibold ${
                          t.pnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                        }`}
                      >
                        {formatCurrency(t.pnl, sym, true)}
                      </div>
                      <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formatR(t.r)} · {formatPips(t.pips)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={() => enterWorkspace('risk')}
                className="font-semibold text-blue-accent hover:underline whitespace-nowrap"
              >
                Risk Desk
              </button>
              <button
                type="button"
                onClick={() => enterWorkspace('calculator')}
                className="font-semibold text-blue-accent hover:underline whitespace-nowrap"
              >
                Lot Calculator
              </button>
              <button
                type="button"
                onClick={() => enterWorkspace('calendar')}
                className="font-semibold text-blue-accent hover:underline whitespace-nowrap"
              >
                P&amp;L Calendar
              </button>
            </div>
          </aside>
          </Reveal>
        </section>

        {/* 2. Core Capabilities Bento Grid */}
        <section id="capabilities" className="max-w-6xl mx-auto px-5 lg:px-8 py-12 lg:py-16">
          <Reveal duration={1.0} distance={26}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-balance">
                  Four desks unified in one ledger
                </h2>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5 max-w-xl">
                  Every execution ties price levels, ICT confluences, risk limits, and psychology into
                  a single auditable record.
                </p>
              </div>
              <button
                type="button"
                onClick={() => enterWorkspace('analytics')}
                className="text-xs font-semibold text-blue-accent hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                View Performance Analytics
              </button>
            </div>
          </Reveal>

          <RevealGroup className="grid grid-cols-1 md:grid-cols-3 gap-5" stagger={0.14}>
            {/* 01 - Wide */}
            <RevealItem className="md:col-span-2 flex" duration={0.95} distance={28}>
            <button
              id="prop-desk"
              type="button"
              onClick={() => enterWorkspace('prop-firms')}
              className="w-full text-left rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-6 hover:border-emerald-accent/60 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  01. Prop Firm Guardrails
                </span>
                <h3 className="font-display font-semibold text-xl">
                  Automated daily drawdown &amp; evaluation phase tracking
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg leading-relaxed">
                  Monitor FTMO, Alpha Capital, and FundingPips limits against live equity before
                  sizing a position.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono tabular-nums">
                <div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    FTMO Phase 1
                  </div>
                  <div className="text-base font-semibold text-emerald-accent mt-0.5">
                    {ftmoPct}% to Target
                  </div>
                </div>
                <div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Daily DD Buffer
                  </div>
                  <div className="text-base font-semibold mt-0.5">
                    {formatCurrency(activeAccount.dailyLossLimit - activeAccount.dailyLossUsed, sym)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Risk Cap / Trade
                  </div>
                  <div className="text-base font-semibold mt-0.5">
                    {activeAccount.maxRiskPerTradePct.toFixed(2)}%
                  </div>
                </div>
              </div>
            </button>
            </RevealItem>

            {/* 02 */}
            <RevealItem className="flex" duration={0.95} distance={28}>
            <button
              type="button"
              onClick={() => enterWorkspace('strategies')}
              className="w-full text-left rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-6 hover:border-blue-accent/60 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  02. ICT Playbooks
                </span>
                <h3 className="font-display font-semibold text-xl">
                  Confluence &amp; killzone edge attribution
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  Tag MSS, FVG, Liquidity Sweeps, and Silver Bullet windows to isolate your highest
                  expectancy setups.
                </p>
              </div>
              <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-blue-accent font-semibold tabular-nums">
                Silver Bullet · 72.7% WR · +2.8R avg
              </div>
            </button>
            </RevealItem>

            {/* 03 */}
            <RevealItem className="flex" duration={0.95} distance={28}>
            <button
              type="button"
              onClick={() => enterWorkspace('checklist')}
              className="w-full text-left rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-6 hover:border-emerald-accent/60 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  03. Execution Discipline
                </span>
                <h3 className="font-display font-semibold text-xl">
                  Pre-trade gate &amp; mistake audit
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  Verify HTF bias, liquidity draw, and emotional neutrality before opening MetaTrader.
                </p>
              </div>
              <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-emerald-accent font-semibold tabular-nums">
                7-Step Verification · 61/64 Rule Compliance
              </div>
            </button>
            </RevealItem>

            {/* 04 - Wide */}
            <RevealItem className="md:col-span-2 flex" duration={0.95} distance={28}>
            <button
              type="button"
              onClick={() => enterWorkspace('mt5-sync')}
              className="w-full text-left rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-6 hover:border-blue-accent/60 transition-colors"
            >
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  04. MT5 Bridge &amp; Backtesting Lab
                </span>
                <h3 className="font-display font-semibold text-xl">
                  Direct ticket ingestion paired with historical sample validation
                </h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg leading-relaxed">
                  Approve pending MT5 Expert Advisor executions or import FTMO CSV ledgers, then
                  compare live execution against 100-trade simulated expectancy.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono tabular-nums">
                <div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    MT5 Queue
                  </div>
                  <div className="text-base font-semibold text-blue-accent mt-0.5">
                    {state.mt5Pending.length} Pending Tickets
                  </div>
                </div>
                <div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Backtest Expectancy
                  </div>
                  <div className="text-base font-semibold text-emerald-accent mt-0.5">+1.12R / trade</div>
                </div>
                <div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Export Formats
                  </div>
                  <div className="text-base font-semibold mt-0.5">CSV &amp; Print PDF</div>
                </div>
              </div>
            </button>
            </RevealItem>
          </RevealGroup>
        </section>

        {/* 3. Quantified Edge Proof Section */}
        <section id="proof" className="max-w-6xl mx-auto px-5 lg:px-8 py-12 lg:py-16">
          <Reveal duration={1.05} distance={32}>
          <div className="rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verified Desk Performance · Nov–Dec 2026
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-balance">
                Consistent 2.38 profit factor across 64 audited trades
              </h2>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Marcus Vance, Senior Prop Desk Trader, eliminated premature NY PM entries after
                isolating Early Entry Before MSS mistakes inside KILAJO and enforcing a strict
                0.50% maximum risk rule per setup.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-6 lg:pl-6 lg:border-l border-light-outline-variant dark:border-dark-outline-variant font-mono tabular-nums">
              <div>
                <div className="text-xs font-sans text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Win Rate (64 Trades)
                </div>
                <div className="font-display font-bold text-3xl text-emerald-accent mt-1">64.1%</div>
              </div>
              <div>
                <div className="text-xs font-sans text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Profit Factor
                </div>
                <div className="font-display font-bold text-3xl mt-1">2.38</div>
              </div>
              <div>
                <div className="text-xs font-sans text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Avg Risk : Reward
                </div>
                <div className="font-display font-bold text-3xl text-blue-accent mt-1">1 : 2.15</div>
              </div>
              <div>
                <div className="text-xs font-sans text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Max Drawdown Peak
                </div>
                <div className="font-display font-bold text-3xl mt-1">-2.45%</div>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* 4. Multi-Account Workspace Launcher */}
        <section id="accounts" className="max-w-6xl mx-auto px-5 lg:px-8 pt-6 pb-20">
          <Reveal duration={1.05} distance={30}>
          <div className="rounded-xl bg-light-surface-container-low/86 dark:bg-dark-surface-container/82 border border-light-outline-variant dark:border-dark-outline-variant p-6 lg:p-10 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-2xl tracking-tight">
                  Enter an isolated account ledger
                </h2>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Select a prop evaluation, live broker account, or practice desk to open its live
                  interface.
                </p>
              </div>
              <button
                type="button"
                onClick={() => enterWorkspace('overview')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent text-sm font-semibold hover:opacity-90 self-start md:self-auto whitespace-nowrap shrink-0"
              >
                <span>Open Active Desk</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {state.accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => launchAccount(acc.id)}
                  className="p-4 rounded-lg bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant text-left hover:border-emerald-accent/60 transition-colors flex flex-col gap-2"
                >
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {acc.type} · {acc.currency}
                  </div>
                  <div className="font-display font-semibold text-base truncate">{acc.name}</div>
                  <div className="flex items-baseline justify-between font-mono text-sm tabular-nums pt-1">
                    <span className="font-semibold">{formatCurrency(acc.equity, acc.symbol)}</span>
                    <span className="text-emerald-accent font-semibold">
                      +{acc.pnlPct.toFixed(2)}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
          </Reveal>
        </section>
      </main>

      {/* Footer with Builder Attribution */}
      <footer className="border-t border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface/84 dark:bg-dark-surface/82">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-7 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-display font-bold text-sm text-light-on-surface dark:text-dark-on-surface">
                KILAJO
              </span>
              <span>Institutional Forex Trade Journal · 2026</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => enterWorkspace('overview')}
                className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => enterWorkspace('journal')}
                className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
              >
                Journal
              </button>
              <button
                type="button"
                onClick={() => enterWorkspace('prop-firms')}
                className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
              >
                Prop Firms
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
              >
                {state.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{state.theme === 'dark' ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>

          <div className="pt-5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              © 2026 KILAJO
            </div>

            <BuilderLogo size="md" />
          </div>
        </div>
      </footer>
    </div>
  );
};
