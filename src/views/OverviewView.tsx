import React, { useState, useMemo } from 'react';
import { ShieldCheck, AlertTriangle, ArrowRight, GitCompareArrows } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPips, formatR } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

type TimeframeKey = '1D' | '1W' | '1M' | '1Y';

interface CurveSeries {
  label: string;
  points: { xLabel: string; val: number }[];
  comparePoints: { xLabel: string; val: number }[];
}

const CURVE_DATA: Record<TimeframeKey, CurveSeries> = {
  '1D': {
    label: 'Intraday · Dec 01, 2026',
    points: [
      { xLabel: '07:00', val: 106300 },
      { xLabel: '08:30', val: 106680 },
      { xLabel: '09:20', val: 107180 },
      { xLabel: '11:00', val: 107040 },
      { xLabel: '13:30', val: 107420 },
      { xLabel: '14:30', val: 107890 },
      { xLabel: '15:10', val: 108420.5 },
    ],
    comparePoints: [
      { xLabel: '07:00', val: 104100 },
      { xLabel: '08:30', val: 104250 },
      { xLabel: '09:20', val: 104500 },
      { xLabel: '11:00', val: 104380 },
      { xLabel: '13:30', val: 104610 },
      { xLabel: '14:30', val: 104790 },
      { xLabel: '15:10', val: 104920 },
    ],
  },
  '1W': {
    label: 'Weekly · Nov 25 – Dec 01',
    points: [
      { xLabel: 'Nov 25', val: 104200 },
      { xLabel: 'Nov 26', val: 104840 },
      { xLabel: 'Nov 27', val: 104840 },
      { xLabel: 'Nov 28', val: 105420 },
      { xLabel: 'Nov 29', val: 106180 },
      { xLabel: 'Nov 30', val: 105840 },
      { xLabel: 'Dec 01', val: 108420.5 },
    ],
    comparePoints: [
      { xLabel: 'Nov 25', val: 102400 },
      { xLabel: 'Nov 26', val: 102750 },
      { xLabel: 'Nov 27', val: 102820 },
      { xLabel: 'Nov 28', val: 103150 },
      { xLabel: 'Nov 29', val: 103480 },
      { xLabel: 'Nov 30', val: 103610 },
      { xLabel: 'Dec 01', val: 104150 },
    ],
  },
  '1M': {
    label: 'Monthly · Nov 01 – Dec 01',
    points: [
      { xLabel: 'Nov 01', val: 100000 },
      { xLabel: 'Nov 04', val: 100520 },
      { xLabel: 'Nov 08', val: 101310 },
      { xLabel: 'Nov 11', val: 100940 },
      { xLabel: 'Nov 15', val: 102680 },
      { xLabel: 'Nov 18', val: 103540 },
      { xLabel: 'Nov 21', val: 103120 },
      { xLabel: 'Nov 25', val: 105150 },
      { xLabel: 'Nov 28', val: 106680 },
      { xLabel: 'Nov 30', val: 107410 },
      { xLabel: 'Dec 01', val: 108420.5 },
    ],
    comparePoints: [
      { xLabel: 'Nov 01', val: 100000 },
      { xLabel: 'Nov 04', val: 100350 },
      { xLabel: 'Nov 08', val: 100820 },
      { xLabel: 'Nov 11', val: 101240 },
      { xLabel: 'Nov 15', val: 101580 },
      { xLabel: 'Nov 18', val: 102090 },
      { xLabel: 'Nov 21', val: 102340 },
      { xLabel: 'Nov 25', val: 102960 },
      { xLabel: 'Nov 28', val: 103410 },
      { xLabel: 'Nov 30', val: 103820 },
      { xLabel: 'Dec 01', val: 104150 },
    ],
  },
  '1Y': {
    label: 'Annual · Jan – Dec 2026',
    points: [
      { xLabel: 'Jan', val: 92400 },
      { xLabel: 'Feb', val: 94100 },
      { xLabel: 'Mar', val: 95800 },
      { xLabel: 'Apr', val: 94900 },
      { xLabel: 'May', val: 97400 },
      { xLabel: 'Jun', val: 99200 },
      { xLabel: 'Jul', val: 101500 },
      { xLabel: 'Aug', val: 102900 },
      { xLabel: 'Sep', val: 104800 },
      { xLabel: 'Oct', val: 106200 },
      { xLabel: 'Nov', val: 107410 },
      { xLabel: 'Dec', val: 108420.5 },
    ],
    comparePoints: [
      { xLabel: 'Jan', val: 96000 },
      { xLabel: 'Feb', val: 96800 },
      { xLabel: 'Mar', val: 97400 },
      { xLabel: 'Apr', val: 98100 },
      { xLabel: 'May', val: 98900 },
      { xLabel: 'Jun', val: 99700 },
      { xLabel: 'Jul', val: 100400 },
      { xLabel: 'Aug', val: 101200 },
      { xLabel: 'Sep', val: 102100 },
      { xLabel: 'Oct', val: 103000 },
      { xLabel: 'Nov', val: 103700 },
      { xLabel: 'Dec', val: 104150 },
    ],
  },
};

export const OverviewView: React.FC = () => {
  const { activeAccount, accountTrades, setActiveView, openTradeDetail } = useApp();
  const [timeframe, setTimeframe] = useState<TimeframeKey>('1M');
  const [showCompare, setShowCompare] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const sym = activeAccount.symbol;
  const scaleFactor = activeAccount.initialBalance / 100000;

  const series = useMemo(() => {
    const raw = CURVE_DATA[timeframe];
    const pts = raw.points.map((p, idx) => {
      const scaled = p.val * scaleFactor;
      return {
        xLabel: p.xLabel,
        val: idx === raw.points.length - 1 ? activeAccount.equity : scaled,
      };
    });
    const cmp = raw.comparePoints.map((p) => ({
      xLabel: p.xLabel,
      val: p.val * scaleFactor,
    }));
    return { label: raw.label, points: pts, comparePoints: cmp };
  }, [timeframe, scaleFactor, activeAccount.equity]);

  // Build SVG path geometry
  const width = 560;
  const height = 180;
  const padY = 18;
  const allVals = [
    ...series.points.map((p) => p.val),
    ...(showCompare ? series.comparePoints.map((p) => p.val) : []),
  ];
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(...allVals);
  const span = Math.max(1, maxVal - minVal);

  const mapX = (i: number, len: number) => (len <= 1 ? 0 : (i / (len - 1)) * width);
  const mapY = (v: number) => height - padY - ((v - minVal) / span) * (height - padY * 2);

  const primaryCoords = series.points.map((p, i) => ({
    x: mapX(i, series.points.length),
    y: mapY(p.val),
    ...p,
  }));
  const compareCoords = series.comparePoints.map((p, i) => ({
    x: mapX(i, series.comparePoints.length),
    y: mapY(p.val),
    ...p,
  }));

  const primaryLinePath = primaryCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const primaryAreaPath = `${primaryLinePath} L ${width} ${height} L 0 ${height} Z`;
  const compareLinePath = compareCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  // KPIs based on active account + recorded trades
  const isBaselineFtmo = activeAccount.id === 'acc-ftmo-100k' && activeAccount.totalTradesRecorded === 64;
  const wins = accountTrades.filter((t) => t.outcome === 'win').length;
  const losses = accountTrades.filter((t) => t.outcome === 'loss').length;
  const be = accountTrades.filter((t) => t.outcome === 'be').length;

  const totalTradesDisplay = isBaselineFtmo ? 64 : Math.max(activeAccount.totalTradesRecorded, accountTrades.length);
  const winCountDisplay = isBaselineFtmo ? 41 : wins;
  const lossCountDisplay = isBaselineFtmo ? 20 : losses;
  const beCountDisplay = isBaselineFtmo ? 3 : be;
  const winRateDisplay = isBaselineFtmo
    ? '64.1%'
    : totalTradesDisplay > 0
    ? `${((winCountDisplay / totalTradesDisplay) * 100).toFixed(1)}%`
    : '0.0%';

  const avgPnlPerTrade =
    totalTradesDisplay > 0 ? Math.round(activeAccount.totalPnl / totalTradesDisplay) : 0;

  const recentTrades = accountTrades.slice(0, 4);
  const activePoint = hoverIdx !== null ? primaryCoords[hoverIdx] : primaryCoords[primaryCoords.length - 1];

  return (
    <div className="flex flex-col gap-5">
      {/* Top Grid: Account Equity + Equity Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Account Summary + Discipline */}
        <Reveal className="lg:col-span-4 flex flex-col gap-5" duration={0.95} distance={24}>
          <article className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Current Equity
              </span>
              <span
                className={`px-2 py-0.5 rounded-md font-mono text-xs font-semibold ${
                  activeAccount.pnlPct >= 0
                    ? 'bg-emerald-soft text-on-emerald-soft'
                    : 'bg-loss-soft text-on-loss-soft'
                }`}
              >
                {activeAccount.pnlPct >= 0 ? '+' : ''}
                {activeAccount.pnlPct.toFixed(2)}%
              </span>
            </div>

            <div>
              <p className="font-display font-bold text-3xl tracking-tight font-mono">
                {formatCurrency(activeAccount.equity, sym)}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`font-mono text-sm font-semibold ${
                    activeAccount.totalPnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                  }`}
                >
                  {formatCurrency(activeAccount.totalPnl, sym, true)}
                </span>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Total P&amp;L
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Account Balance
                </div>
                <div className="font-mono text-sm font-medium mt-0.5">
                  {formatCurrency(activeAccount.balance, sym)}
                </div>
              </div>
              <div>
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Initial Balance
                </div>
                <div className="font-mono text-sm font-medium mt-0.5">
                  {formatCurrency(activeAccount.initialBalance, sym)}
                </div>
              </div>
            </div>
          </article>

          {/* Discipline Score Card */}
          <article className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3.5 flex-1 justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-accent" />
                <h2 className="font-display font-semibold text-base">Discipline Score</h2>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-emerald-soft text-on-emerald-soft text-xs font-semibold font-mono">
                {activeAccount.winStreak}W Streak
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-bold text-3xl font-mono">
                  {activeAccount.disciplineScore}
                </span>
                <span className="font-mono text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  / 100
                </span>
              </div>
              <span className="text-xs font-medium text-emerald-accent">
                {activeAccount.ruleFollowedTrades} of {activeAccount.totalTradesRecorded} trades
                followed rules
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-accent transition-all duration-300"
                style={{ width: `${activeAccount.disciplineScore}%` }}
              />
            </div>

            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Scored on pre-trade checklist completion, max {activeAccount.maxRiskPerTradePct}%
              risk adherence, and stop-loss discipline.
            </p>
          </article>
        </Reveal>

        {/* Right Column: Interactive Equity Curve */}
        <Reveal className="lg:col-span-8 flex" delay={0.14} duration={1.05} distance={28}>
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="font-display font-semibold text-base">Equity Curve</h2>
                <span className="font-mono text-xs text-emerald-accent font-semibold">
                  {activePoint.xLabel}: {formatCurrency(activePoint.val, sym)}
                </span>
              </div>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {series.label}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div
                role="tablist"
                aria-label="Equity timeframe"
                className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              >
                {(['1D', '1W', '1M', '1Y'] as TimeframeKey[]).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    role="tab"
                    aria-selected={timeframe === tf}
                    onClick={() => {
                      setTimeframe(tf);
                      setHoverIdx(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      timeframe === tf
                        ? 'bg-light-surface-container-low/88 dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-xs'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-pressed={showCompare}
                onClick={() => setShowCompare((c) => !c)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  showCompare
                    ? 'bg-blue-soft text-on-blue-soft border-blue-accent/40'
                    : 'bg-light-surface-container dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
                <span>Compare</span>
              </button>
            </div>
          </div>

          {/* SVG Line Chart */}
          <div className="w-full relative pt-2">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-52 sm:h-60 overflow-visible"
              role="img"
              aria-label="Equity growth chart"
              onMouseLeave={() => setHoverIdx(null)}
            >
              <defs>
                <linearGradient id="overviewAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#18B981" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#18B981" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Gridlines */}
              {[0.2, 0.5, 0.85].map((ratio, idx) => {
                const y = height * ratio;
                return (
                  <line
                    key={idx}
                    x1="0"
                    y1={y}
                    x2={width}
                    y2={y}
                    className="stroke-light-outline-variant dark:stroke-dark-outline"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                );
              })}

              <text
                x="4"
                y="14"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
              >
                {sym}
                {(maxVal / 1000).toFixed(1)}K
              </text>
              <text
                x="4"
                y={height - 6}
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
              >
                {sym}
                {(minVal / 1000).toFixed(1)}K
              </text>

              <path d={primaryAreaPath} fill="url(#overviewAreaGrad)" />

              {showCompare && (
                <path
                  d={compareLinePath}
                  fill="none"
                  stroke="#4C8DFF"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              <path
                d={primaryLinePath}
                fill="none"
                stroke="#18B981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Hover Targets */}
              {primaryCoords.map((pt, idx) => (
                <g key={pt.xLabel}>
                  {hoverIdx === idx && (
                    <line
                      x1={pt.x}
                      y1={padY}
                      x2={pt.x}
                      y2={height - padY}
                      stroke="#9AA6BA"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoverIdx === idx || idx === primaryCoords.length - 1 ? 4.5 : 0}
                    fill="#18B981"
                    className="stroke-light-surface-container-low dark:stroke-dark-surface"
                    strokeWidth="2"
                  />
                  <rect
                    x={Math.max(0, pt.x - width / primaryCoords.length / 2)}
                    y="0"
                    width={width / primaryCoords.length}
                    height={height}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoverIdx(idx)}
                  />
                </g>
              ))}
            </svg>

            <div className="flex items-center justify-between text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              <span>{series.points[0].xLabel}</span>
              <span>{series.points[Math.floor(series.points.length / 2)].xLabel}</span>
              <span>{series.points[series.points.length - 1].xLabel}</span>
            </div>
          </div>

          {showCompare && (
            <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-accent" />
                {activeAccount.shortName} (+{activeAccount.pnlPct.toFixed(2)}%)
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-accent" />
                IC Markets Live (+4.15%)
              </span>
            </div>
          )}
        </article>
        </Reveal>
      </div>

      {/* 6 Performance KPIs */}
      <section aria-label="Performance metrics" className="flex flex-col gap-3">
        <Reveal duration={0.85} distance={18}>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base">Performance</h2>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Last 30 days
            </span>
          </div>
        </Reveal>

        <RevealGroup className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3" stagger={0.09}>
          <RevealItem className="flex">
          <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Trades
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold text-xl font-mono">
                {totalTradesDisplay}
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {winCountDisplay}W / {lossCountDisplay}L
              </span>
            </div>
          </article>
          </RevealItem>

          <RevealItem className="flex">
          <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Win Rate
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold text-xl font-mono text-emerald-accent">
                {winRateDisplay}
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {beCountDisplay} BE
              </span>
            </div>
          </article>
          </RevealItem>

          <RevealItem className="flex">
          <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Profit Factor
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold text-xl font-mono">2.38</span>
              <span className="font-mono text-xs text-emerald-accent">+0.24</span>
            </div>
          </article>
          </RevealItem>

          <RevealItem className="flex">
          <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Avg Risk:Reward
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold text-xl font-mono">1 : 2.15</span>
              <span className="font-mono text-xs text-blue-accent">+0.74R</span>
            </div>
          </article>
          </RevealItem>

          <RevealItem className="flex">
          <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Net Profit
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold text-xl font-mono text-emerald-accent">
                {activeAccount.totalPnl >= 0 ? '+' : '-'}
                {sym}
                {Math.abs(Math.round(activeAccount.totalPnl)).toLocaleString('en-US')}
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                +{sym}
                {Math.abs(avgPnlPerTrade)}/tr
              </span>
            </div>
          </article>
          </RevealItem>

          <RevealItem className="flex">
          <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Max Drawdown
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold text-xl font-mono text-loss-red">
                -{((activeAccount.maxDrawdownUsed / activeAccount.initialBalance) * 100).toFixed(2)}%
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                -{sym}
                {activeAccount.maxDrawdownUsed.toLocaleString('en-US')}
              </span>
            </div>
          </article>
          </RevealItem>
        </RevealGroup>
      </section>

      {/* Bottom Grid: Edge & Insights + Recent Trades */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Edge & Insights */}
        <Reveal className="lg:col-span-5 flex flex-col gap-3" duration={1.0} distance={26}>
          <h2 className="font-display font-semibold text-base">Edge &amp; Insights</h2>
          <div className="grid grid-cols-2 gap-3">
            <article className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Weekly P&amp;L
              </span>
              <span className="font-display font-semibold text-lg font-mono text-emerald-accent">
                +{sym}2,140.00
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                11 trades · 72.7% WR
              </span>
            </article>

            <article className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Monthly P&amp;L
              </span>
              <span className="font-display font-semibold text-lg font-mono text-emerald-accent">
                {formatCurrency(activeAccount.totalPnl, sym, true)}
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {totalTradesDisplay} trades · +{activeAccount.pnlPct.toFixed(2)}%
              </span>
            </article>

            <article className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Best Pair
              </span>
              <span className="font-display font-semibold text-lg">EUR/USD</span>
              <span className="font-mono text-xs text-emerald-accent">
                +{sym}4,910 · 71% WR
              </span>
            </article>

            <article className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Best Strategy
              </span>
              <span className="font-display font-semibold text-lg">Silver Bullet</span>
              <span className="font-mono text-xs text-blue-accent">2.8R avg · PF 3.1</span>
            </article>
          </div>

          <button
            type="button"
            onClick={() => setActiveView('psychology')}
            className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-3 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <AlertTriangle className="w-5 h-5 text-loss-red shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Most Common Mistake
                </div>
                <div className="font-semibold text-sm truncate">Early Entry Before MSS</div>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-loss-red shrink-0">
              3x · -{sym}640
            </span>
          </button>
        </Reveal>

        {/* Recent Trades */}
        <Reveal className="lg:col-span-7 flex flex-col gap-3" delay={0.14} duration={1.0} distance={26}>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base">Recent Trades</h2>
            <button
              type="button"
              onClick={() => setActiveView('journal')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-accent hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
            {recentTrades.map((trade) => {
              const pnlColor =
                trade.pnl > 0
                  ? 'text-emerald-accent'
                  : trade.pnl < 0
                  ? 'text-loss-red'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
              return (
                <button
                  key={trade.id}
                  type="button"
                  onClick={() => openTradeDetail(trade.id)}
                  className="w-full p-4 flex flex-col gap-1.5 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        #{trade.id}
                      </span>
                      <span className="font-display font-semibold text-base">{trade.pair}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          trade.side === 'BUY'
                            ? 'bg-emerald-soft text-on-emerald-soft'
                            : 'bg-loss-soft text-on-loss-soft'
                        }`}
                      >
                        {trade.side}
                      </span>
                    </div>
                    <span className={`font-mono text-sm font-semibold ${pnlColor}`}>
                      {formatCurrency(trade.pnl, sym, true)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>
                      {trade.strategy} · {trade.session} · {formatPips(trade.pips)}
                    </span>
                    <span className={`font-mono font-semibold ${pnlColor}`}>
                      {formatR(trade.r)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </div>
  );
};
