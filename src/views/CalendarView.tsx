import React, { useState, useMemo } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NOVEMBER_BASELINE_DAILY_PNL } from '../data/seedData';
import { formatCurrency } from '../utils/format';
import { Reveal, RevealGroup, RevealItem } from '../components/ScrollReveal';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarView: React.FC = () => {
  const { accountTrades, activeAccount, openTradeDetail } = useApp();
  const [month, setMonth] = useState<'2026-11' | '2026-12'>('2026-11');
  const [selectedDay, setSelectedDay] = useState<string>('2026-11-25');

  const sym = activeAccount.symbol;

  const dayMap = useMemo(() => {
    const map: Record<string, { pnl: number; trades: number; rulesPct: number }> = {};
    if (activeAccount.id === 'acc-ftmo-100k') {
      Object.entries(NOVEMBER_BASELINE_DAILY_PNL).forEach(([d, val]) => {
        map[d] = { ...val };
      });
    }
    accountTrades.forEach((t) => {
      if (!map[t.isoDate]) {
        map[t.isoDate] = { pnl: t.pnl, trades: 1, rulesPct: t.followedPlan ? 100 : 0 };
      } else if (activeAccount.id !== 'acc-ftmo-100k') {
        const cur = map[t.isoDate];
        const nextCount = cur.trades + 1;
        map[t.isoDate] = {
          pnl: cur.pnl + t.pnl,
          trades: nextCount,
          rulesPct: Math.round((cur.rulesPct * cur.trades + (t.followedPlan ? 100 : 0)) / nextCount),
        };
      }
    });
    return map;
  }, [accountTrades, activeAccount.id]);

  // 2026-11-01 is Sunday (index 6 in Mon-Sun); 2026-12-01 is Tuesday (index 1 in Mon-Sun)
  const daysInMonth = month === '2026-11' ? 30 : 31;
  const leadingBlanks = month === '2026-11' ? 6 : 1;

  const cells = useMemo(() => {
    const arr: (string | null)[] = [];
    for (let i = 0; i < leadingBlanks; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      arr.push(`${month}-${String(d).padStart(2, '0')}`);
    }
    return arr;
  }, [month, leadingBlanks, daysInMonth]);

  const monthTotals = useMemo(() => {
    let pnl = 0;
    let greenDays = 0;
    let redDays = 0;
    Object.entries(dayMap).forEach(([date, info]) => {
      if (date.startsWith(month)) {
        pnl += info.pnl;
        if (info.pnl > 0) greenDays += 1;
        else if (info.pnl < 0) redDays += 1;
      }
    });
    return { pnl, greenDays, redDays };
  }, [dayMap, month]);

  const selectedDayTrades = accountTrades.filter((t) => t.isoDate === selectedDay);
  const selectedDaySummary = dayMap[selectedDay];

  return (
    <div className="flex flex-col gap-5">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Trading Calendar</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Daily P&amp;L heatmap and session execution discipline
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setMonth('2026-11');
              setSelectedDay('2026-11-25');
            }}
            className="p-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant"
            aria-label="November 2026"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 py-1.5 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-display font-semibold flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-accent" />
            <span>{month === '2026-11' ? 'November 2026' : 'December 2026'}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setMonth('2026-12');
              setSelectedDay('2026-12-01');
            }}
            className="p-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant"
            aria-label="December 2026"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      </Reveal>

      {/* Month Strip */}
      <RevealGroup className="grid grid-cols-3 gap-3" stagger={0.09}>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Month Net P&amp;L
          </div>
          <div
            className={`font-mono font-bold text-lg mt-0.5 ${
              monthTotals.pnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
            }`}
          >
            {formatCurrency(monthTotals.pnl, sym, true)}
          </div>
        </div>
        </RevealItem>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Green Days
          </div>
          <div className="font-mono font-bold text-lg text-emerald-accent mt-0.5">
            {monthTotals.greenDays}
          </div>
        </div>
        </RevealItem>
        <RevealItem>
        <div className="h-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Red Days
          </div>
          <div className="font-mono font-bold text-lg text-loss-red mt-0.5">
            {monthTotals.redDays}
          </div>
        </div>
        </RevealItem>
      </RevealGroup>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Grid */}
        <Reveal className="lg:col-span-8 flex" duration={1.0} distance={26}>
        <section className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4">
          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="text-center text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant py-1"
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((iso, idx) => {
              if (!iso) return <div key={`blank-${idx}`} className="h-16 sm:h-20" />;
              const dayNum = parseInt(iso.slice(-2), 10);
              const data = dayMap[iso];
              const isSelected = selectedDay === iso;
              const bgTone = !data
                ? 'bg-light-surface-container/60 dark:bg-dark-surface-container-low/60'
                : data.pnl > 0
                ? 'bg-emerald-soft/45 dark:bg-emerald-soft/65'
                : data.pnl < 0
                ? 'bg-loss-soft/45 dark:bg-loss-soft/65'
                : 'bg-blue-soft/35';

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDay(iso)}
                  className={`h-16 sm:h-20 rounded-lg p-1.5 sm:p-2 border flex flex-col justify-between text-left transition-colors ${bgTone} ${
                    isSelected
                      ? 'border-blue-accent ring-1 ring-blue-accent'
                      : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-outline dark:hover:border-dark-outline'
                  }`}
                >
                  <span className="font-mono text-[11px] font-semibold opacity-80">{dayNum}</span>
                  {data && (
                    <div>
                      <div
                        className={`font-mono text-[10px] sm:text-xs font-bold truncate ${
                          data.pnl > 0
                            ? 'text-emerald-accent'
                            : data.pnl < 0
                            ? 'text-loss-red'
                            : 'text-blue-accent'
                        }`}
                      >
                        {data.pnl >= 0 ? '+' : '-'}
                        {sym}
                        {Math.abs(Math.round(data.pnl))}
                      </div>
                      <div className="hidden sm:block font-mono text-[10px] opacity-70">
                        {data.trades}tr
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
        </Reveal>

        {/* Selected Day Breakdown */}
        <Reveal className="lg:col-span-4 flex" delay={0.14} duration={1.0} distance={26}>
        <section className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Selected Session
              </div>
              <h2 className="font-display font-bold text-lg font-mono">{selectedDay}</h2>
            </div>
            {selectedDaySummary && (
              <span
                className={`font-mono font-bold text-base ${
                  selectedDaySummary.pnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                }`}
              >
                {formatCurrency(selectedDaySummary.pnl, sym, true)}
              </span>
            )}
          </div>

          {selectedDaySummary ? (
            <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selectedDaySummary.trades} trade(s) · {selectedDaySummary.rulesPct}% plan compliance
            </div>
          ) : (
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No executions recorded on this date.
            </div>
          )}

          <div className="flex flex-col gap-2">
            {selectedDayTrades.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => openTradeDetail(t.id)}
                className="p-3 rounded-lg bg-light-surface-container/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-left hover:border-blue-accent/60"
              >
                <div>
                  <div className="font-semibold text-sm">
                    {t.pair} · {t.side}
                  </div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.strategy}
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-semibold ${
                    t.pnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                  }`}
                >
                  {formatCurrency(t.pnl, sym, true)}
                </span>
              </button>
            ))}
          </div>
        </section>
        </Reveal>
      </div>
    </div>
  );
};
