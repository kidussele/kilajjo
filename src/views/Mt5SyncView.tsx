import React from 'react';
import { RefreshCw, CheckCircle2, Server } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPips, formatPrice, formatR } from '../utils/format';
import { Reveal } from '../components/ScrollReveal';

export const Mt5SyncView: React.FC = () => {
  const { state, activeAccount, approveMt5Trades, setActiveView } = useApp();
  const sym = activeAccount.symbol;

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">MT5 Auto-Sync Bridge</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Automated trade ingestion from MetaTrader 5 Expert Advisor
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-soft text-on-emerald-soft text-xs font-semibold self-start sm:self-auto">
          <Server className="w-3.5 h-3.5" />
          <span>EA Connected · #519042</span>
        </span>
      </div>
      </Reveal>

      {/* Bridge Status Card */}
      <Reveal delay={0.08} duration={0.95} distance={24}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Target Ledger
          </div>
          <div className="font-display font-semibold text-sm mt-0.5">{activeAccount.name}</div>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Heartbeat Latency
          </div>
          <div className="font-mono font-semibold text-sm text-emerald-accent mt-0.5">18 ms · TLS 1.3</div>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Pending Queue
          </div>
          <div className="font-mono font-semibold text-sm mt-0.5">
            {state.mt5Pending.length} closed ticket(s)
          </div>
        </div>
      </section>
      </Reveal>

      {/* Pending Tickets */}
      <Reveal delay={0.16} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-blue-accent" />
            <h2 className="font-display font-semibold text-base">Pending Closed Tickets</h2>
          </div>
          {state.mt5Pending.length > 0 && (
            <button
              type="button"
              onClick={approveMt5Trades}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve &amp; Save All ({state.mt5Pending.length})</span>
            </button>
          )}
        </div>

        {state.mt5Pending.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center gap-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-accent" />
            <p className="font-display font-semibold text-base">All MT5 tickets synced</p>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              New closed executions from MetaTrader 5 will appear here automatically.
            </p>
            <button
              type="button"
              onClick={() => setActiveView('journal')}
              className="mt-2 px-4 py-2 rounded-lg bg-blue-soft text-on-blue-soft text-xs font-semibold"
            >
              Open Trade Journal
            </button>
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {state.mt5Pending.map((mt) => (
              <div key={mt.ticket} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs opacity-75">#{mt.ticket}</span>
                    <span className="font-display font-semibold">{mt.pair}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        mt.side === 'BUY'
                          ? 'bg-emerald-soft text-on-emerald-soft'
                          : 'bg-loss-soft text-on-loss-soft'
                      }`}
                    >
                      {mt.side}
                    </span>
                    <span className="font-mono text-xs opacity-75">{mt.lot.toFixed(2)} lots</span>
                  </div>
                  <div className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {formatPrice(mt.entry, mt.pair)} → {formatPrice(mt.exit, mt.pair)} · {mt.session} · {mt.date}
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono">
                  <div className={`font-semibold ${mt.pnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'}`}>
                    {formatCurrency(mt.pnl, sym, true)}
                  </div>
                  <div className="text-xs opacity-80">
                    {formatR(mt.r)} · {formatPips(mt.pips)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      </Reveal>
    </div>
  );
};
