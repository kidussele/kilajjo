import React from 'react';
import { Brain, ListChecks, Check, AlertTriangle, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

export const PsychologyView: React.FC<{ checklistMode?: boolean }> = ({
  checklistMode = false,
}) => {
  const {
    state,
    activeAccount,
    toggleChecklistItem,
    togglePostAudit,
    setActiveView,
    openNewTradeModal,
  } = useApp();

  const checkedCount = state.checklist.filter((c) => c.checked).length;
  const totalChecklist = state.checklist.length;
  const readyPct = Math.round((checkedCount / Math.max(1, totalChecklist)) * 100);

  if (checklistMode) {
    return (
      <div className="flex flex-col gap-5 max-w-3xl">
        <Reveal duration={0.85} distance={20}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-semibold text-xl">Pre-Trade Execution Checklist</h1>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Complete every verification step prior to placing an order on {activeAccount.shortName}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold self-start sm:self-auto ${
              readyPct === 100
                ? 'bg-emerald-soft text-on-emerald-soft'
                : 'bg-blue-soft text-on-blue-soft'
            }`}
          >
            {checkedCount} / {totalChecklist} Verified ({readyPct}%)
          </span>
        </div>
        </Reveal>

        <Reveal delay={0.1} duration={1.0} distance={26}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden mb-1">
            <div
              className="h-full rounded-full bg-emerald-accent transition-all duration-300"
              style={{ width: `${readyPct}%` }}
            />
          </div>

          <div className="flex flex-col gap-2">
            {state.checklist.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChecklistItem(item.id)}
                className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                  item.checked
                    ? 'bg-emerald-soft/45 dark:bg-emerald-soft/60 border-emerald-accent/40'
                    : 'bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                      item.checked
                        ? 'bg-emerald-accent border-emerald-accent text-on-emerald-accent'
                        : 'border-light-outline dark:border-dark-outline'
                    }`}
                  >
                    {item.checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-sm font-medium">
                    <span className="font-mono text-xs opacity-60 mr-2">0{idx + 1}.</span>
                    {item.label}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-between">
            <button
              type="button"
              onClick={() => setActiveView('psychology')}
              className="px-4 py-2.5 rounded-lg border border-light-outline dark:border-dark-outline text-xs font-semibold"
            >
              View Psychology Desk
            </button>
            <button
              type="button"
              onClick={openNewTradeModal}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent text-sm font-semibold hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              <span>Proceed to Log Trade</span>
            </button>
          </div>
        </section>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Trading Psychology &amp; Discipline</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Behavioral edge tracking, tilt triggers, and post-session self-audit
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveView('checklist')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-accent text-on-blue-accent text-xs font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          <ListChecks className="w-4 h-4" />
          <span>Open Pre-Trade Checklist ({checkedCount}/{totalChecklist})</span>
        </button>
      </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Discipline Index & Emotional State Matrix */}
        <Reveal className="lg:col-span-5 flex" duration={0.95} distance={26}>
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-emerald-accent" />
              <h2 className="font-display font-semibold text-base">Discipline Index</h2>
            </div>
            <span className="font-mono font-bold text-2xl text-emerald-accent">
              {activeAccount.disciplineScore} / 100
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {[
              { state: 'Calm & Focused', wr: '71.4% WR', pnl: '+$9,120', pct: 78, pos: true },
              { state: 'Hesitant', wr: '50.0% WR', pnl: '+$140', pct: 32, pos: true },
              { state: 'FOMO / Impatient', wr: '22.2% WR', pnl: '-$840', pct: 18, pos: false },
            ].map((row) => (
              <div key={row.state} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{row.state}</span>
                  <span className={`font-mono font-semibold ${row.pos ? 'text-emerald-accent' : 'text-loss-red'}`}>
                    {row.wr} · {row.pnl}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.pos ? 'bg-emerald-accent' : 'bg-loss-red'}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
        </Reveal>

        {/* Post-Trade Self Audit + Costly Mistakes */}
        <Reveal className="lg:col-span-7 flex flex-col gap-5" delay={0.14} duration={1.0} distance={26}>
          <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
            <h2 className="font-display font-semibold text-base">Post-Trade Self Audit (Today)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { key: 'followedPlan' as const, label: 'Followed Entry Playbook 100%', goodWhenTrue: true },
                { key: 'enteredEarly' as const, label: 'Entered Early Before MSS', goodWhenTrue: false },
                { key: 'movedStop' as const, label: 'Widened Stop Loss Mid-Trade', goodWhenTrue: false },
                { key: 'overtraded' as const, label: 'Took Revenge / Extra Trade', goodWhenTrue: false },
              ].map((item) => {
                const active = state.postTradeAudit[item.key];
                const tone = active
                  ? item.goodWhenTrue
                    ? 'bg-emerald-soft/60 border-emerald-accent/40'
                    : 'bg-loss-soft/60 border-loss-red/40'
                  : 'bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border-light-outline-variant dark:border-dark-outline-variant';
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => togglePostAudit(item.key)}
                    className={`p-3 rounded-lg border flex items-center justify-between text-left transition-colors ${tone}`}
                  >
                    <span className="text-xs font-semibold">{item.label}</span>
                    <span className="font-mono text-xs font-bold">{active ? 'YES' : 'NO'}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-loss-red" />
              <h2 className="font-display font-semibold text-base">Most Costly Mistake Tags</h2>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-sm">
              {[
                { tag: 'Early Entry Before MSS', count: '3 occurrences', cost: '-$650.00' },
                { tag: 'NY PM Session Low Liquidity', count: '2 occurrences', cost: '-$340.00' },
                { tag: 'Missed Partial at +1.5R', count: '4 occurrences', cost: '-$280.00 opp.' },
              ].map((m) => (
                <div key={m.tag} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm">{m.tag}</div>
                    <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {m.count}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-loss-red">{m.cost}</span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
};
