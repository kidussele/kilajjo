import React, { useState } from 'react';
import { CandlestickChart, Plus, ArrowLeft, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ICT_CONFLUENCES } from '../data/seedData';
import { formatCurrency } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

export const StrategiesView: React.FC<{ detailMode?: boolean }> = ({ detailMode = false }) => {
  const {
    state,
    selectedStrategyId,
    openStrategyDetail,
    setActiveView,
    addStrategy,
  } = useApp();

  const [confluenceFilter, setConfluenceFilter] = useState<string>('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [sessions, setSessions] = useState('NY AM (13:30–16:00)');
  const [rules, setRules] = useState('1. HTF bias · 2. Liquidity sweep · 3. M5 MSS + FVG entry.');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Liquidity Sweep', 'MSS', 'FVG']);

  const selected =
    state.strategies.find((s) => s.id === selectedStrategyId) || state.strategies[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStrategy({
      name: name.trim(),
      summary: `${sessions.split(' ')[0]} · ${selectedTags.slice(0, 3).join(' + ')}`,
      sessions,
      confluences: selectedTags.length ? selectedTags : ['MSS', 'FVG'],
      requiredRules: rules,
      status: 'TESTING',
      bestPair: 'EUR/USD',
      bestPairWr: 60,
      bestSession: sessions,
      tradesCount: 0,
      winRate: 0,
      avgR: 0,
      profitFactor: 0,
      netPnl: 0,
    });
    setName('');
    setShowAdd(false);
  };

  if (detailMode && selected) {
    return (
      <div className="flex flex-col gap-5 max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveView('strategies')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Strategies</span>
          </button>
          <span className="px-2.5 py-1 rounded bg-emerald-soft text-on-emerald-soft text-xs font-semibold">
            {selected.status}
          </span>
        </div>

        <Reveal duration={0.95} distance={24}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="font-display font-bold text-2xl">{selected.name}</h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {selected.summary}
              </p>
            </div>
            <div className="font-mono font-bold text-2xl text-emerald-accent">
              {formatCurrency(selected.netPnl, '$', true)}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Win Rate
              </div>
              <div className="font-mono font-semibold text-base mt-0.5">{selected.winRate.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Avg R-Multiple
              </div>
              <div className="font-mono font-semibold text-base text-blue-accent mt-0.5">
                +{selected.avgR.toFixed(1)}R
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Profit Factor
              </div>
              <div className="font-mono font-semibold text-base mt-0.5">{selected.profitFactor.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Best Pair
              </div>
              <div className="font-mono font-semibold text-base mt-0.5">
                {selected.bestPair} ({selected.bestPairWr}%)
              </div>
            </div>
          </div>
        </section>
        </Reveal>

        <Reveal delay={0.14} duration={1.0} distance={26}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <h2 className="font-display font-semibold text-base">Entry Criteria &amp; ICT Confluences</h2>
          <div className="flex flex-wrap gap-1.5">
            {selected.confluences.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded bg-blue-soft text-on-blue-soft text-xs font-semibold"
              >
                {tag}
              </span>
            ))}
          </div>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            {selected.requiredRules}
          </p>
        </section>
        </Reveal>
      </div>
    );
  }

  const filtered =
    confluenceFilter === 'ALL'
      ? state.strategies
      : state.strategies.filter((s) => s.confluences.includes(confluenceFilter));

  return (
    <div className="flex flex-col gap-5">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">ICT Playbook &amp; Strategies</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Track edge expectancy grouped by Smart Money / ICT confluence models
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Strategy</span>
        </button>
      </div>
      </Reveal>

      {/* Confluence Filter Strip */}
      <Reveal delay={0.08} duration={0.9} distance={18}>
      <div className="flex flex-wrap gap-1.5">
        {['ALL', ...ICT_CONFLUENCES].map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setConfluenceFilter(tag)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              confluenceFilter === tag
                ? 'bg-blue-soft text-on-blue-soft border-blue-accent/40'
                : 'bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>
      </Reveal>

      <RevealGroup className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" stagger={0.11}>
        {filtered.map((s) => (
          <RevealItem key={s.id} className="flex">
          <button
            type="button"
            onClick={() => openStrategyDetail(s.id)}
            className="w-full text-left rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 hover:border-emerald-accent/60 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <CandlestickChart className="w-5 h-5 text-emerald-accent shrink-0" />
                <div>
                  <div className="font-display font-bold text-base">{s.name}</div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {s.sessions}
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-soft text-on-emerald-soft text-[11px] font-semibold">
                {s.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-light-outline-variant dark:border-dark-outline-variant font-mono">
              <div>
                <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Win Rate
                </div>
                <div className="text-sm font-semibold">{s.winRate.toFixed(1)}%</div>
              </div>
              <div>
                <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Avg R
                </div>
                <div className="text-sm font-semibold text-blue-accent">+{s.avgR.toFixed(1)}R</div>
              </div>
              <div>
                <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Net P&amp;L
                </div>
                <div className="text-sm font-semibold text-emerald-accent">
                  +${s.netPnl.toLocaleString('en-US')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {s.confluences.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container-low text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {tag}
                </span>
              ))}
            </div>
          </button>
          </RevealItem>
        ))}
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
              <h2 className="font-display font-semibold text-base">Create ICT Playbook</h2>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Strategy Name
              </span>
              <input
                type="text"
                required
                placeholder="e.g. NY AM Unicorn Model"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Primary Killzone
              </span>
              <input
                type="text"
                value={sessions}
                onChange={(e) => setSessions(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ICT_CONFLUENCES.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setSelectedTags((prev) =>
                        prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
                      )
                    }
                    className={`px-2 py-1 rounded text-xs font-semibold border ${
                      active
                        ? 'bg-blue-soft text-on-blue-soft border-blue-accent/40'
                        : 'bg-light-surface-container dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Required Rules
              </span>
              <textarea
                rows={3}
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
            >
              Save Strategy
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
