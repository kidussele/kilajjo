import React from 'react';
import { ShieldAlert, Calculator, CheckCircle2, AlertTriangle, Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

export const RiskView: React.FC = () => {
  const { activeAccount, setActiveView } = useApp();
  const sym = activeAccount.symbol;

  const dailyUsedPct = Math.min(
    100,
    (activeAccount.dailyLossUsed / Math.max(1, activeAccount.dailyLossLimit)) * 100
  );
  const maxUsedPct = Math.min(
    100,
    (activeAccount.maxDrawdownUsed / Math.max(1, activeAccount.maxDrawdownLimit)) * 100
  );
  const dailyRemaining = Math.max(0, activeAccount.dailyLossLimit - activeAccount.dailyLossUsed);
  const maxRemaining = Math.max(0, activeAccount.maxDrawdownLimit - activeAccount.maxDrawdownUsed);
  const riskPerTradeDollar = (activeAccount.initialBalance * activeAccount.maxRiskPerTradePct) / 100;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Risk Desk</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Real-time drawdown guardrails and exposure limits for {activeAccount.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveView('calculator')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          <Calculator className="w-4 h-4" />
          <span>Position Size Calculator</span>
        </button>
      </div>
      </Reveal>

      {/* Guardrail Gauges */}
      <RevealGroup className="grid grid-cols-1 lg:grid-cols-2 gap-5" stagger={0.14}>
        <RevealItem className="flex">
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-accent" />
              <h2 className="font-display font-semibold text-base">Daily Loss Guardrail</h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-soft text-on-emerald-soft text-xs font-mono font-semibold">
              {dailyUsedPct.toFixed(1)}% Used
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Remaining Today
              </div>
              <div className="font-display font-bold text-2xl font-mono mt-0.5">
                {formatCurrency(dailyRemaining, sym)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Daily Limit
              </div>
              <div className="font-mono text-sm font-semibold mt-0.5">
                {formatCurrency(activeAccount.dailyLossLimit, sym)}
              </div>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                dailyUsedPct > 70 ? 'bg-loss-red' : 'bg-emerald-accent'
              }`}
              style={{ width: `${dailyUsedPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
            <span>Used: {formatCurrency(activeAccount.dailyLossUsed, sym)}</span>
            <span>Resets 00:00 Server Time</span>
          </div>
        </article>
        </RevealItem>

        <RevealItem className="flex">
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-accent" />
              <h2 className="font-display font-semibold text-base">Max Overall Drawdown</h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-blue-soft text-on-blue-soft text-xs font-mono font-semibold">
              {maxUsedPct.toFixed(1)}% Used
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Buffer Remaining
              </div>
              <div className="font-display font-bold text-2xl font-mono mt-0.5">
                {formatCurrency(maxRemaining, sym)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max Trailing/Static Limit
              </div>
              <div className="font-mono text-sm font-semibold mt-0.5">
                {formatCurrency(activeAccount.maxDrawdownLimit, sym)}
              </div>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                maxUsedPct > 65 ? 'bg-warning' : 'bg-blue-accent'
              }`}
              style={{ width: `${maxUsedPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
            <span>Peak DD: {formatCurrency(activeAccount.maxDrawdownUsed, sym)}</span>
            <span>Floor: {formatCurrency(activeAccount.initialBalance - activeAccount.maxDrawdownLimit, sym)}</span>
          </div>
        </article>
        </RevealItem>
      </RevealGroup>

      {/* Risk Allocation & Protocol */}
      <RevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-3" stagger={0.09}>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Max Risk / Trade
          </div>
          <div className="font-display font-bold text-xl font-mono mt-1">
            {activeAccount.maxRiskPerTradePct.toFixed(2)}%
          </div>
          <div className="font-mono text-xs text-emerald-accent mt-0.5">
            {formatCurrency(riskPerTradeDollar, sym)} per R
          </div>
        </div>
        </RevealItem>

        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Trades Today
          </div>
          <div className="font-display font-bold text-xl font-mono mt-1">
            {activeAccount.tradesToday} / {activeAccount.maxTradesPerDay}
          </div>
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {activeAccount.maxTradesPerDay - activeAccount.tradesToday} slots left
          </div>
        </div>
        </RevealItem>

        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Daily Target Cap
          </div>
          <div className="font-display font-bold text-xl font-mono text-blue-accent mt-1">
            +{activeAccount.dailyProfitTargetPct.toFixed(1)}%
          </div>
          <div className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            +{formatCurrency((activeAccount.initialBalance * activeAccount.dailyProfitTargetPct) / 100, sym)}
          </div>
        </div>
        </RevealItem>

        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Max Open Positions
          </div>
          <div className="font-display font-bold text-xl font-mono mt-1">
            0 / {activeAccount.maxOpenPositions}
          </div>
          <div className="text-xs text-emerald-accent mt-0.5">Desk Flat</div>
        </div>
        </RevealItem>
      </RevealGroup>

      {/* Institutional Guardrail Rules */}
      <Reveal delay={0.12} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
        <h2 className="font-display font-semibold text-base">Automated Rule Enforcement</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-lg bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-accent shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold">Hard Stop Required</div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Every position must carry a server-side SL before entering killzone execution.
              </p>
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-accent shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold">2-Loss Daily Lockout</div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Stop trading automatically after two consecutive full -1.0R stops in one day.
              </p>
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold">High-Impact News Buffer</div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                No new entries 15 minutes before or after FOMC, CPI, or NFP releases.
              </p>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
};
