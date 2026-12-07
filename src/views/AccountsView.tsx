import React, { useState } from 'react';
import { Wallet, Plus, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AccountType } from '../types';
import { formatCurrency } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

export const AccountsView: React.FC = () => {
  const { state, activeAccount, setActiveAccountId, addAccount } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('PROP FIRM');
  const [balance, setBalance] = useState('50000');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const init = Math.max(1000, parseFloat(balance) || 50000);
    const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    addAccount({
      name: name.trim(),
      shortName: name.trim().slice(0, 18),
      type,
      currency,
      symbol: sym,
      brokerMeta: `${currency} · Manual / MT5`,
      initialBalance: init,
      balance: init,
      equity: init,
      totalPnl: 0,
      pnlPct: 0,
      syncStatus: 'Ready',
      dailyLossLimit: +(init * 0.05).toFixed(0),
      dailyLossUsed: 0,
      maxDrawdownLimit: +(init * 0.1).toFixed(0),
      maxDrawdownUsed: 0,
      maxRiskPerTradePct: 0.5,
      dailyProfitTargetPct: 2.0,
      maxOpenPositions: 2,
      maxTradesPerDay: 3,
      tradesToday: 0,
      disciplineScore: 100,
      ruleFollowedTrades: 0,
      totalTradesRecorded: 0,
      winStreak: 0,
    });
    setName('');
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Trading Accounts</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Switch isolated prop, live broker, and practice ledgers
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Account</span>
        </button>
      </div>
      </Reveal>

      <RevealGroup className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" stagger={0.11}>
        {state.accounts.map((acc) => {
          const isSelected = acc.id === activeAccount.id;
          return (
            <RevealItem key={acc.id} className="flex">
            <button
              type="button"
              onClick={() => setActiveAccountId(acc.id)}
              className={`w-full text-left rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border p-5 flex flex-col gap-4 transition-colors ${
                isSelected
                  ? 'border-emerald-accent ring-1 ring-emerald-accent/40'
                  : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-blue-accent/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-emerald-accent shrink-0" />
                  <div>
                    <div className="font-display font-bold text-base">{acc.name}</div>
                    <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {acc.brokerMeta}
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-soft text-on-emerald-soft text-[11px] font-semibold">
                    <Check className="w-3 h-3" />
                    Active
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-mono font-bold text-2xl">
                  {formatCurrency(acc.equity, acc.symbol)}
                </span>
                <span
                  className={`font-mono text-xs font-semibold ${
                    acc.totalPnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                  }`}
                >
                  {formatCurrency(acc.totalPnl, acc.symbol, true)} ({acc.pnlPct >= 0 ? '+' : ''}
                  {acc.pnlPct.toFixed(2)}%)
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{acc.type}</span>
                <span>{acc.totalTradesRecorded} trades · {acc.syncStatus}</span>
              </div>
            </button>
            </RevealItem>
          );
        })}
      </RevealGroup>

      {showAdd && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">Add Trading Account</h2>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium">Account Label</span>
              <input
                type="text"
                required
                placeholder="e.g. FundingPips $50K"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium">Account Type</span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AccountType)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="PROP FIRM">PROP FIRM</option>
                  <option value="LIVE">LIVE</option>
                  <option value="DEMO">DEMO</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'USD' | 'EUR' | 'GBP')}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium">Initial Balance</span>
              <input
                type="number"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
              />
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
            >
              Create Account
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
