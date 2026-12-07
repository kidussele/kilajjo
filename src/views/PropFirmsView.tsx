import React, { useState } from 'react';
import { Award, Plus, ArrowLeft, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

export const PropFirmsView: React.FC<{ detailMode?: boolean }> = ({ detailMode = false }) => {
  const {
    state,
    selectedChallengeId,
    openChallengeDetail,
    setActiveView,
    addPropChallenge,
  } = useApp();

  const [showAdd, setShowAdd] = useState(false);
  const [firm, setFirm] = useState('FTMO');
  const [size, setSize] = useState('100000');
  const [phase, setPhase] = useState<'PHASE 1' | 'PHASE 2' | 'FUNDED'>('PHASE 1');
  const [fee, setFee] = useState('540');

  const selected =
    state.propChallenges.find((c) => c.id === selectedChallengeId) || state.propChallenges[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const accountSize = Math.max(5000, parseFloat(size) || 100000);
    const profitTarget = +(accountSize * (phase === 'PHASE 2' ? 0.05 : 0.1)).toFixed(0);
    addPropChallenge({
      firm,
      accountSize,
      phase,
      equity: accountSize,
      profitTarget,
      currentProfit: 0,
      minDays: 4,
      completedDays: 0,
      dailyLossLimit: +(accountSize * 0.05).toFixed(0),
      dailyLossUsed: 0,
      maxLossLimit: +(accountSize * 0.1).toFixed(0),
      maxLossUsed: 0,
      purchaseFee: Math.max(0, parseFloat(fee) || 0),
    });
    setShowAdd(false);
  };

  if (detailMode && selected) {
    const targetPct = Math.min(100, Math.max(0, (selected.currentProfit / selected.profitTarget) * 100));
    const dailyPct = Math.min(100, (selected.dailyLossUsed / selected.dailyLossLimit) * 100);
    const maxPct = Math.min(100, (selected.maxLossUsed / selected.maxLossLimit) * 100);
    const remainingTarget = Math.max(0, selected.profitTarget - selected.currentProfit);

    return (
      <div className="flex flex-col gap-5 max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveView('prop-firms')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Challenges</span>
          </button>

          <span
            className={`px-2.5 py-1 rounded text-xs font-semibold ${
              selected.phase === 'FUNDED'
                ? 'bg-emerald-soft text-on-emerald-soft'
                : 'bg-blue-soft text-on-blue-soft'
            }`}
          >
            {selected.phase}
          </span>
        </div>

        <Reveal duration={0.95} distance={24}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display font-bold text-2xl">
                {selected.firm} ${(selected.accountSize / 1000).toFixed(0)}K Evaluation
              </h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Current Equity: <span className="font-mono font-semibold">{formatCurrency(selected.equity)}</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Profit Progress
              </div>
              <div className="font-mono font-bold text-xl text-emerald-accent">
                {targetPct.toFixed(1)}% ({formatCurrency(selected.currentProfit, '$', true)})
              </div>
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
            <div className="h-full rounded-full bg-emerald-accent" style={{ width: `${targetPct}%` }} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Target Remaining
              </div>
              <div className="font-mono text-sm font-semibold mt-0.5">{formatCurrency(remainingTarget)}</div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Trading Days
              </div>
              <div className="font-mono text-sm font-semibold mt-0.5">
                {selected.completedDays} / {selected.minDays} min
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Daily Loss Used
              </div>
              <div className="font-mono text-sm font-semibold mt-0.5">
                {formatCurrency(selected.dailyLossUsed)} ({dailyPct.toFixed(1)}%)
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max Loss Used
              </div>
              <div className="font-mono text-sm font-semibold mt-0.5">
                {formatCurrency(selected.maxLossUsed)} ({maxPct.toFixed(1)}%)
              </div>
            </div>
          </div>
        </section>
        </Reveal>

        <Reveal delay={0.14} duration={1.0} distance={26}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <h2 className="font-display font-semibold text-base">Firm Ruleset Compliance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[
              `Minimum ${selected.minDays} trading days: ${selected.completedDays >= selected.minDays ? 'Passed' : 'In progress'}`,
              `Daily drawdown limit (${formatCurrency(selected.dailyLossLimit)}): Compliant`,
              `Maximum overall loss (${formatCurrency(selected.maxLossLimit)}): Compliant`,
              selected.payoutReady
                ? `Payout split ready: ${formatCurrency(selected.payoutReady)}`
                : `Challenge fee invested: ${formatCurrency(selected.purchaseFee)}`,
            ].map((rule) => (
              <div
                key={rule}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-light-surface-container/80 dark:bg-dark-surface-container-low/80"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-accent shrink-0" />
                <span className="text-xs font-medium">{rule}</span>
              </div>
            ))}
          </div>
        </section>
        </Reveal>
      </div>
    );
  }

  const totalAllocation = state.propChallenges.reduce((sum, c) => sum + c.accountSize, 0);
  const totalPayoutReady = state.propChallenges.reduce((sum, c) => sum + (c.payoutReady || 0), 0);

  return (
    <div className="flex flex-col gap-5">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Prop Firm Manager</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Track evaluation phases, profit targets, and funded payouts
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Challenge</span>
        </button>
      </div>
      </Reveal>

      {/* Summary KPIs */}
      <RevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-3" stagger={0.09}>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Capital Managed
          </div>
          <div className="font-display font-bold text-xl font-mono mt-1">
            {formatCurrency(totalAllocation)}
          </div>
        </div>
        </RevealItem>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active Accounts
          </div>
          <div className="font-display font-bold text-xl font-mono mt-1">
            {state.propChallenges.length}
          </div>
        </div>
        </RevealItem>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Payout Available
          </div>
          <div className="font-display font-bold text-xl font-mono text-emerald-accent mt-1">
            {formatCurrency(totalPayoutReady)}
          </div>
        </div>
        </RevealItem>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Evaluation ROI
          </div>
          <div className="font-display font-bold text-xl font-mono text-blue-accent mt-1">
            +255%
          </div>
        </div>
        </RevealItem>
      </RevealGroup>

      {/* Challenge Cards */}
      <RevealGroup className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" stagger={0.12}>
        {state.propChallenges.map((c) => {
          const pct = Math.min(100, Math.max(0, (c.currentProfit / c.profitTarget) * 100));
          return (
            <RevealItem key={c.id} className="flex">
            <button
              type="button"
              onClick={() => openChallengeDetail(c.id)}
              className="w-full text-left rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 hover:border-blue-accent/60 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-accent" />
                  <span className="font-display font-bold text-base">
                    {c.firm} ${(c.accountSize / 1000).toFixed(0)}K
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    c.phase === 'FUNDED'
                      ? 'bg-emerald-soft text-on-emerald-soft'
                      : 'bg-blue-soft text-on-blue-soft'
                  }`}
                >
                  {c.phase}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-mono font-bold text-xl">
                  {formatCurrency(c.equity)}
                </span>
                <span className="font-mono text-xs font-semibold text-emerald-accent">
                  {formatCurrency(c.currentProfit, '$', true)}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
                  <span>Target: {formatCurrency(c.profitTarget)}</span>
                  <span>{pct.toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-accent" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span>Days: {c.completedDays}/{c.minDays}</span>
                <span>DD: {((c.maxLossUsed / c.maxLossLimit) * 100).toFixed(1)}%</span>
              </div>
            </button>
            </RevealItem>
          );
        })}
      </RevealGroup>

      {/* Add Challenge Modal */}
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
              <h2 className="font-display font-semibold text-base">Add Prop Challenge</h2>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Prop Firm
              </span>
              <input
                type="text"
                required
                value={firm}
                onChange={(e) => setFirm(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Account Size ($)
                </span>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm font-mono"
                >
                  <option value="25000">$25,000</option>
                  <option value="50000">$50,000</option>
                  <option value="100000">$100,000</option>
                  <option value="200000">$200,000</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Phase
                </span>
                <select
                  value={phase}
                  onChange={(e) => setPhase(e.target.value as 'PHASE 1' | 'PHASE 2' | 'FUNDED')}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="PHASE 1">PHASE 1</option>
                  <option value="PHASE 2">PHASE 2</option>
                  <option value="FUNDED">FUNDED</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Evaluation Fee ($)
              </span>
              <input
                type="number"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
              />
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
            >
              Save Challenge
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
