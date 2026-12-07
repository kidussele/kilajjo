import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

type PnlMode = 'daily' | 'monthly';
type BreakdownDim = 'pair' | 'session' | 'strategy' | 'weekday' | 'rmult';

const BREAKDOWN_DATA: Record<
  BreakdownDim,
  { label: string; sub: string; val: string; pct: number; pos: boolean }[]
> = {
  pair: [
    { label: 'EUR/USD', sub: '34 trades · 70.6% WR', val: '+$4,910.00', pct: 82, pos: true },
    { label: 'GBP/USD', sub: '22 trades · 59.1% WR', val: '+$2,460.50', pct: 54, pos: true },
    { label: 'USD/JPY', sub: '8 trades · 50.0% WR', val: '+$1,050.00', pct: 28, pos: true },
  ],
  session: [
    { label: 'NY AM (13:30–16:00)', sub: '28 trades · 71.4% WR', val: '+$5,120.00', pct: 86, pos: true },
    { label: 'London (07:00–10:30)', sub: '24 trades · 62.5% WR', val: '+$3,640.50', pct: 64, pos: true },
    { label: 'NY PM (18:00–20:00)', sub: '12 trades · 41.7% WR', val: '-$340.00', pct: 18, pos: false },
  ],
  strategy: [
    { label: 'ICT Silver Bullet', sub: '22 trades · 2.8R avg', val: '+$4,480.00', pct: 84, pos: true },
    { label: 'Liquidity Sweep + FVG', sub: '20 trades · 2.1R avg', val: '+$2,920.50', pct: 62, pos: true },
    { label: 'OTE + MSS', sub: '14 trades · 1.6R avg', val: '+$1,360.00', pct: 38, pos: true },
    { label: 'Breaker Block', sub: '8 trades · 0.8R avg', val: '-$340.00', pct: 16, pos: false },
  ],
  weekday: [
    { label: 'Tuesday', sub: '16 trades · 75.0% WR', val: '+$3,180.00', pct: 88, pos: true },
    { label: 'Wednesday', sub: '14 trades · 64.3% WR', val: '+$2,240.50', pct: 65, pos: true },
    { label: 'Thursday', sub: '15 trades · 66.7% WR', val: '+$2,110.00', pct: 60, pos: true },
    { label: 'Monday', sub: '11 trades · 54.5% WR', val: '+$980.00', pct: 32, pos: true },
    { label: 'Friday', sub: '8 trades · 37.5% WR', val: '-$90.00', pct: 12, pos: false },
  ],
  rmult: [
    { label: '+3.0R and above', sub: '9 trades', val: '14.1%', pct: 36, pos: true },
    { label: '+2.0R to +2.9R', sub: '18 trades', val: '28.1%', pct: 72, pos: true },
    { label: '+1.0R to +1.9R', sub: '14 trades', val: '21.9%', pct: 56, pos: true },
    { label: '0.0R (Breakeven)', sub: '3 trades', val: '4.7%', pct: 14, pos: true },
    { label: '-1.0R (Full Stop)', sub: '20 trades', val: '31.2%', pct: 78, pos: false },
  ],
};

const DAILY_BARS = [
  { label: 'Nov 12', val: 640 },
  { label: 'Nov 14', val: -310 },
  { label: 'Nov 17', val: 1120 },
  { label: 'Nov 19', val: 480 },
  { label: 'Nov 21', val: -490 },
  { label: 'Nov 24', val: 1280 },
  { label: 'Nov 25', val: 620 },
  { label: 'Nov 26', val: -240 },
  { label: 'Nov 28', val: 890 },
  { label: 'Nov 29', val: 1090 },
  { label: 'Nov 30', val: -340 },
  { label: 'Dec 01', val: 1420 },
];

const MONTHLY_BARS = [
  { label: 'Jul', val: 1840 },
  { label: 'Aug', val: -920 },
  { label: 'Sep', val: 3120 },
  { label: 'Oct', val: 2640 },
  { label: 'Nov', val: 4180 },
  { label: 'Dec', val: 2120 },
];

export const AnalyticsView: React.FC = () => {
  const { state, activeAccount } = useApp();
  const [period, setPeriod] = useState('Last 30 Days');
  const [compareAcc, setCompareAcc] = useState('none');
  const [pnlMode, setPnlMode] = useState<PnlMode>('daily');
  const [dim, setDim] = useState<BreakdownDim>('pair');
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const sym = activeAccount.symbol;
  const bars = pnlMode === 'daily' ? DAILY_BARS : MONTHLY_BARS;
  const maxAbsBar = Math.max(...bars.map((b) => Math.abs(b.val)));

  const stats = [
    { label: 'Net Profit', value: `+${sym}${activeAccount.totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, tone: 'text-emerald-accent' },
    { label: 'Total Pips', value: '+412.5', tone: 'text-emerald-accent' },
    { label: 'Profit Factor', value: '2.38', tone: '' },
    { label: 'Expectancy', value: `+${sym}131.57`, tone: 'text-blue-accent' },
    { label: 'Avg Win', value: `+${sym}356.10`, tone: 'text-emerald-accent' },
    { label: 'Avg Loss', value: `-${sym}309.00`, tone: 'text-loss-red' },
    { label: 'Largest Win', value: `+${sym}1,840.00`, tone: 'text-emerald-accent' },
    { label: 'Largest Loss', value: `-${sym}520.00`, tone: 'text-loss-red' },
    { label: 'Avg R Multiple', value: '+0.74R', tone: 'text-blue-accent' },
    { label: 'Recovery Factor', value: '3.44', tone: '' },
    { label: 'Max Consec. Wins', value: '7', tone: 'text-emerald-accent' },
    { label: 'Max Consec. Losses', value: '3', tone: 'text-loss-red' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header Filters */}
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Performance Analytics</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Institutional edge breakdown across sessions, pairs, and R-multiples
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Time period"
            className="px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
          >
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
            <option>Year to Date</option>
            <option>All Time</option>
          </select>

          <select
            value={compareAcc}
            onChange={(e) => setCompareAcc(e.target.value)}
            aria-label="Compare account"
            className="px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
          >
            <option value="none">Compare: None</option>
            {state.accounts
              .filter((a) => a.id !== activeAccount.id)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  vs {a.shortName} (+{a.pnlPct.toFixed(2)}%)
                </option>
              ))}
          </select>
        </div>
      </div>
      </Reveal>

      {/* Outcome Distribution + 12 Key Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Reveal className="lg:col-span-4 flex" duration={0.95} distance={26}>
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base">Outcome Distribution</h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              64 Trades
            </span>
          </div>

          <div className="w-full h-3 rounded-full overflow-hidden flex bg-light-surface-container dark:bg-dark-surface-container-low">
            <div className="h-full bg-emerald-accent" style={{ width: '64.1%' }} />
            <div className="h-full bg-loss-red" style={{ width: '31.2%' }} />
            <div className="h-full bg-blue-accent" style={{ width: '4.7%' }} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Win Rate
              </span>
              <p className="font-display font-bold text-lg font-mono text-emerald-accent">64.1%</p>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                41 trades
              </span>
            </div>
            <div>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Loss Rate
              </span>
              <p className="font-display font-bold text-lg font-mono text-loss-red">31.2%</p>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                20 trades
              </span>
            </div>
            <div>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Breakeven
              </span>
              <p className="font-display font-bold text-lg font-mono text-blue-accent">4.7%</p>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                3 trades
              </span>
            </div>
          </div>

          {compareAcc !== 'none' && (
            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant text-xs text-blue-accent font-mono">
              Benchmark comparison active: {activeAccount.shortName} outperforming by +4.27%
            </div>
          )}
        </article>
        </Reveal>

        <RevealGroup className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3" stagger={0.055}>
          {stats.map((s) => (
            <RevealItem key={s.label} className="flex">
            <div
              className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-1.5"
            >
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {s.label}
              </span>
              <span className={`font-display font-semibold text-base font-mono ${s.tone}`}>
                {s.value}
              </span>
            </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      {/* P&L History + Multi-Dimension Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* P&L History Bar Chart */}
        <Reveal className="lg:col-span-6 flex" duration={1.0} distance={28}>
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-semibold text-base">P&amp;L History</h2>
              <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {hoveredBar !== null
                  ? `${bars[hoveredBar].label}: ${
                      bars[hoveredBar].val >= 0 ? '+' : '-'
                    }${sym}${Math.abs(bars[hoveredBar].val)}`
                  : `${period} · Hover bar to inspect`}
              </p>
            </div>
            <div className="inline-grid grid-cols-2 gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              {(['daily', 'monthly'] as PnlMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPnlMode(m);
                    setHoveredBar(null);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                    pnlMode === m
                      ? 'bg-light-surface-container-low/88 dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <svg
            viewBox="0 0 420 160"
            className="w-full h-48"
            role="img"
            aria-label="Profit and loss bar chart"
            onMouseLeave={() => setHoveredBar(null)}
          >
            <line
              x1="0"
              y1="96"
              x2="420"
              y2="96"
              className="stroke-light-outline dark:stroke-dark-outline"
              strokeWidth="1"
            />
            {bars.map((bar, idx) => {
              const slotW = 420 / bars.length;
              const barW = Math.min(36, slotW * 0.62);
              const x = idx * slotW + (slotW - barW) / 2;
              const h = Math.max(8, (Math.abs(bar.val) / maxAbsBar) * 76);
              const y = bar.val >= 0 ? 96 - h : 96;
              return (
                <g
                  key={bar.label}
                  onMouseEnter={() => setHoveredBar(idx)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="4"
                    fill={bar.val >= 0 ? '#18B981' : '#EF6464'}
                    opacity={hoveredBar === null || hoveredBar === idx ? 1 : 0.45}
                  />
                  <text
                    x={x + barW / 2}
                    y="150"
                    textAnchor="middle"
                    className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[9px]"
                  >
                    {bar.label.replace('Nov ', 'N')}
                  </text>
                </g>
              );
            })}
          </svg>
        </article>
        </Reveal>

        {/* Multi-Dimension Edge Breakdown */}
        <Reveal className="lg:col-span-6 flex" delay={0.14} duration={1.0} distance={28}>
        <article className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-base">Edge Breakdown</h2>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
              {(
                [
                  { id: 'pair', label: 'Pair' },
                  { id: 'session', label: 'Session' },
                  { id: 'strategy', label: 'Strategy' },
                  { id: 'weekday', label: 'Weekday' },
                  { id: 'rmult', label: 'R-Mult' },
                ] as { id: BreakdownDim; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDim(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    dim === tab.id
                      ? 'bg-light-surface-container-low/88 dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3.5">
            {BREAKDOWN_DATA[dim].map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-sm">{row.label}</span>
                  <span
                    className={`font-mono text-sm font-semibold ${
                      row.pos ? 'text-emerald-accent' : 'text-loss-red'
                    }`}
                  >
                    {row.val}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-low overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      row.pos ? 'bg-emerald-accent' : 'bg-loss-red'
                    }`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {row.sub}
                </span>
              </div>
            ))}
          </div>
        </article>
        </Reveal>
      </div>
    </div>
  );
};
