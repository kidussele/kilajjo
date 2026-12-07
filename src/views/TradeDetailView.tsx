import React from 'react';
import { ArrowLeft, Pencil } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPips, formatPrice, formatR } from '../utils/format';
import { Reveal } from '../components/ScrollReveal';

export const TradeDetailView: React.FC = () => {
  const {
    state,
    selectedTradeId,
    setActiveView,
    openEditTradeModal,
    activeAccount,
  } = useApp();

  const trade =
    state.trades.find((t) => t.id === selectedTradeId) ||
    state.trades.find((t) => t.accountId === activeAccount.id) ||
    state.trades[0];

  if (!trade) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Trade not found.
        </p>
        <button
          type="button"
          onClick={() => setActiveView('journal')}
          className="mt-3 px-4 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-sm font-semibold"
        >
          Back to Journal
        </button>
      </div>
    );
  }

  const acc = state.accounts.find((a) => a.id === trade.accountId) || activeAccount;
  const sym = acc.symbol;
  const pnlColor =
    trade.pnl > 0
      ? 'text-emerald-accent'
      : trade.pnl < 0
      ? 'text-loss-red'
      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      {/* Contextual Top Actions */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveView('journal')}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Journal</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            #{trade.id}
          </span>
          <h1 className="font-display font-bold text-lg">{trade.pair}</h1>
        </div>

        <button
          type="button"
          onClick={() => openEditTradeModal(trade)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-sm font-semibold hover:opacity-90"
        >
          <Pencil className="w-4 h-4" />
          <span>Edit</span>
        </button>
      </div>

      {/* Outcome Hero */}
      <Reveal duration={0.95} distance={24}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                trade.side === 'BUY'
                  ? 'bg-emerald-soft text-on-emerald-soft'
                  : 'bg-loss-soft text-on-loss-soft'
              }`}
            >
              {trade.side}
            </span>
            <span className="px-2 py-0.5 rounded bg-blue-soft text-on-blue-soft text-xs font-semibold">
              {acc.shortName}
            </span>
          </div>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {trade.date} UTC
          </span>
        </div>

        <div className="flex items-baseline justify-between flex-wrap gap-3">
          <p className={`font-display font-bold text-3xl font-mono ${pnlColor}`}>
            {formatCurrency(trade.pnl, sym, true)}
          </p>
          <span className={`font-mono text-base font-semibold ${pnlColor}`}>
            {formatR(trade.r)} · {formatPips(trade.pips)}
          </span>
        </div>
      </section>
      </Reveal>

      {/* Execution Matrix */}
      <Reveal delay={0.1} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Entry Price
          </div>
          <p className="font-mono text-sm font-semibold mt-0.5">
            {formatPrice(trade.entry, trade.pair)}
          </p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Exit Price
          </div>
          <p className="font-mono text-sm font-semibold mt-0.5">
            {formatPrice(trade.exit, trade.pair)}
          </p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Stop Loss
          </div>
          <p className="font-mono text-sm font-semibold text-loss-red mt-0.5">
            {formatPrice(trade.sl, trade.pair)}
          </p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Take Profit
          </div>
          <p className="font-mono text-sm font-semibold text-emerald-accent mt-0.5">
            {formatPrice(trade.tp, trade.pair)}
          </p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Lot Size
          </div>
          <p className="font-mono text-sm font-semibold mt-0.5">{trade.lot.toFixed(2)} lots</p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Risk
          </div>
          <p className="font-mono text-sm font-semibold mt-0.5">
            {trade.riskPct.toFixed(2)}% ({formatCurrency(trade.riskAmt, sym)})
          </p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Commission / Swap
          </div>
          <p className="font-mono text-sm font-semibold mt-0.5">
            {formatCurrency(trade.commission, sym)} / {formatCurrency(trade.swap, sym)}
          </p>
        </div>
        <div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Session
          </div>
          <p className="font-semibold text-sm mt-0.5">{trade.session}</p>
        </div>
      </section>
      </Reveal>

      {/* ICT Strategy & Psychology */}
      <Reveal delay={0.18} duration={1.05} distance={28}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <h2 className="font-display font-semibold text-base">ICT Strategy &amp; Confluences</h2>
          <div className="text-xs font-mono text-blue-accent font-medium">
            {[trade.strategy, ...trade.confluences].join(' · ')}
          </div>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            {trade.notes}
          </p>
        </section>

        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base">Psychology &amp; Discipline</h2>
            <span
              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                trade.followedPlan
                  ? 'bg-emerald-soft text-on-emerald-soft'
                  : 'bg-loss-soft text-on-loss-soft'
              }`}
            >
              {trade.followedPlan ? '100% Plan' : 'Rule Break'}
            </span>
          </div>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Pre-trade: {trade.preTradeState} · Post-trade:{' '}
            {trade.followedPlan ? 'Objective' : trade.mistakeTag || 'Needs Review'} · Confidence:{' '}
            <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
              {trade.confidence}/10
            </span>
          </p>
        </section>
      </div>
      </Reveal>
    </div>
  );
};
