import React, { useState } from 'react';
import { History, Plus, ArrowLeft, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TradeSide } from '../types';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

export const BacktestingView: React.FC<{ detailMode?: boolean }> = ({ detailMode = false }) => {
  const {
    state,
    selectedBacktestId,
    openBacktestDetail,
    setActiveView,
    addBacktestProject,
    addBacktestSetup,
  } = useApp();

  const [showNewProject, setShowNewProject] = useState(false);
  const [projName, setProjName] = useState('');
  const [projTf, setProjTf] = useState('M5 / M15');
  const [projRange, setProjRange] = useState('Oct–Nov 2026');

  const [showAddSetup, setShowAddSetup] = useState(false);
  const [setupPair, setSetupPair] = useState('EUR/USD');
  const [setupSide, setSetupSide] = useState<TradeSide>('BUY');
  const [setupEntry, setSetupEntry] = useState('1.0840');
  const [setupExit, setSetupExit] = useState('1.0890');
  const [setupConf, setSetupConf] = useState('M5 FVG + MSS');
  const [setupR, setSetupR] = useState('2.5');

  const selected =
    state.backtests.find((b) => b.id === selectedBacktestId) || state.backtests[0];

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    addBacktestProject({
      name: projName.trim(),
      timeframe: projTf,
      dateRange: projRange,
      totalSetups: 0,
      simWinRate: 62.0,
      simExpectancyR: 0.9,
      simAvgR: 2.2,
      liveWinRate: 64.0,
      liveAvgR: 2.3,
    });
    setProjName('');
    setShowNewProject(false);
  };

  const handleCreateSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const rVal = parseFloat(setupR) || 0;
    addBacktestSetup(selected.id, {
      date: 'Dec 01',
      pair: setupPair,
      side: setupSide,
      entry: parseFloat(setupEntry) || 1.084,
      exit: parseFloat(setupExit) || 1.089,
      confluence: setupConf,
      r: rVal,
      outcome: rVal > 0 ? 'win' : rVal < 0 ? 'loss' : 'be',
    });
    setShowAddSetup(false);
  };

  if (detailMode && selected) {
    return (
      <div className="flex flex-col gap-5 max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveView('backtesting')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Backtesting Lab</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddSetup(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            <span>Log Setup</span>
          </button>
        </div>

        {/* Project Summary + Sim vs Live */}
        <Reveal duration={0.95} distance={24}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="font-display font-bold text-xl">{selected.name}</h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono mt-0.5">
                {selected.timeframe} · {selected.dateRange} · {selected.totalSetups} setups
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-blue-soft text-on-blue-soft font-mono text-xs font-semibold self-start sm:self-auto">
              +{selected.simExpectancyR.toFixed(2)}R Expectancy
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Simulated Win Rate
              </div>
              <div className="font-mono font-semibold text-base mt-0.5">
                {selected.simWinRate.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live Win Rate
              </div>
              <div className="font-mono font-semibold text-base text-emerald-accent mt-0.5">
                {selected.liveWinRate.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Simulated Avg R
              </div>
              <div className="font-mono font-semibold text-base mt-0.5">
                +{selected.simAvgR.toFixed(1)}R
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live Avg R
              </div>
              <div className="font-mono font-semibold text-base text-blue-accent mt-0.5">
                +{selected.liveAvgR.toFixed(1)}R
              </div>
            </div>
          </div>
        </section>
        </Reveal>

        {/* Logged Setups Table */}
        <Reveal delay={0.14} duration={1.0} distance={26}>
        <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <h2 className="font-display font-semibold text-base">Simulated Setups</h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selected.setups.length} logged samples
            </span>
          </div>
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {selected.setups.map((st) => (
              <div key={st.id} className="px-5 py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-semibold">
                    {st.pair} ·{' '}
                    <span className={st.side === 'BUY' ? 'text-emerald-accent' : 'text-loss-red'}>
                      {st.side}
                    </span>
                  </div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {st.date} · {st.confluence}
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div
                    className={`font-semibold ${
                      st.r > 0 ? 'text-emerald-accent' : st.r < 0 ? 'text-loss-red' : ''
                    }`}
                  >
                    {st.r > 0 ? '+' : ''}
                    {st.r.toFixed(1)}R
                  </div>
                  <div className="text-[11px] opacity-75">
                    {st.entry} → {st.exit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        </Reveal>

        {showAddSetup && (
          <div
            className="fixed inset-0 z-50 bg-dark-surface/80 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowAddSetup(false)}
          >
            <form
              onSubmit={handleCreateSetup}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-base">Log Simulation Setup</h2>
                <button type="button" onClick={() => setShowAddSetup(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium">Pair</span>
                  <input
                    type="text"
                    value={setupPair}
                    onChange={(e) => setSetupPair(e.target.value)}
                    className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium">Side</span>
                  <select
                    value={setupSide}
                    onChange={(e) => setSetupSide(e.target.value as TradeSide)}
                    className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium">Entry</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={setupEntry}
                    onChange={(e) => setSetupEntry(e.target.value)}
                    className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium">Exit</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={setupExit}
                    onChange={(e) => setSetupExit(e.target.value)}
                    className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium">Confluence</span>
                  <input
                    type="text"
                    value={setupConf}
                    onChange={(e) => setSetupConf(e.target.value)}
                    className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium">Outcome (R)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={setupR}
                    onChange={(e) => setSetupR(e.target.value)}
                    className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
              >
                Save Setup
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Backtesting Lab</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Validate ICT sample expectancy before deploying live risk capital
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewProject(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>
      </Reveal>

      <RevealGroup className="grid grid-cols-1 md:grid-cols-2 gap-4" stagger={0.12}>
        {state.backtests.map((proj) => (
          <RevealItem key={proj.id} className="flex">
          <button
            type="button"
            onClick={() => openBacktestDetail(proj.id)}
            className="w-full text-left rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 hover:border-blue-accent/60 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <History className="w-5 h-5 text-blue-accent shrink-0" />
                <div>
                  <div className="font-display font-bold text-base">{proj.name}</div>
                  <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {proj.timeframe} · {proj.dateRange}
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-blue-soft text-on-blue-soft font-mono text-xs font-semibold">
                {proj.totalSetups} Setups
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono">
              <div>
                <div className="text-[11px] opacity-75">Sim WR</div>
                <div className="text-sm font-semibold">{proj.simWinRate.toFixed(1)}%</div>
              </div>
              <div>
                <div className="text-[11px] opacity-75">Expectancy</div>
                <div className="text-sm font-semibold text-emerald-accent">
                  +{proj.simExpectancyR.toFixed(2)}R
                </div>
              </div>
              <div>
                <div className="text-[11px] opacity-75">Live WR</div>
                <div className="text-sm font-semibold text-blue-accent">
                  {proj.liveWinRate.toFixed(1)}%
                </div>
              </div>
            </div>
          </button>
          </RevealItem>
        ))}
      </RevealGroup>

      {showNewProject && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowNewProject(false)}
        >
          <form
            onSubmit={handleCreateProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">New Backtest Project</h2>
              <button type="button" onClick={() => setShowNewProject(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium">Project Name</span>
              <input
                type="text"
                required
                placeholder="e.g. XAU/USD NY Open FVG"
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium">Timeframe</span>
                <input
                  type="text"
                  value={projTf}
                  onChange={(e) => setProjTf(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium">Date Range</span>
                <input
                  type="text"
                  value={projRange}
                  onChange={(e) => setProjRange(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
            >
              Create Project
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
