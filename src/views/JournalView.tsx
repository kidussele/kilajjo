import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  Columns3,
  ChevronLeft,
  ChevronRight,
  Pencil,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatPips, formatPrice, formatR } from '../utils/format';
import { Reveal } from '../components/ScrollReveal';

type OutcomeFilter = 'all' | 'win' | 'loss' | 'be';
type SortMode = 'newest' | 'pnl-desc' | 'r-desc' | 'pips-desc';

export const JournalView: React.FC = () => {
  const {
    accountTrades,
    activeAccount,
    openTradeDetail,
    openEditTradeModal,
    openNewTradeModal,
  } = useApp();

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('newest');
  const [outcome, setOutcome] = useState<OutcomeFilter>('all');
  const [pairFilter, setPairFilter] = useState('all');
  const [sideFilter, setSideFilter] = useState('all');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [strategyFilter, setStrategyFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [cols, setCols] = useState({ id: true, prices: true, lot: true, risk: true });
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const sym = activeAccount.symbol;

  const counts = useMemo(() => {
    return {
      all: accountTrades.length,
      win: accountTrades.filter((t) => t.outcome === 'win').length,
      loss: accountTrades.filter((t) => t.outcome === 'loss').length,
      be: accountTrades.filter((t) => t.outcome === 'be').length,
    };
  }, [accountTrades]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = accountTrades.filter((t) => {
      if (outcome !== 'all' && t.outcome !== outcome) return false;
      if (pairFilter !== 'all' && t.pair !== pairFilter) return false;
      if (sideFilter !== 'all' && t.side !== sideFilter) return false;
      if (sessionFilter !== 'all' && t.session !== sessionFilter) return false;
      if (strategyFilter !== 'all' && t.strategy !== strategyFilter) return false;
      if (q) {
        const hay = `${t.id} ${t.pair} ${t.strategy} ${t.session}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'pnl-desc') return [...list].sort((a, b) => b.pnl - a.pnl);
    if (sort === 'r-desc') return [...list].sort((a, b) => b.r - a.r);
    if (sort === 'pips-desc') return [...list].sort((a, b) => b.pips - a.pips);
    return list;
  }, [accountTrades, outcome, pairFilter, sideFilter, sessionFilter, strategyFilter, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const netFilteredPnl = filtered.reduce((sum, t) => sum + t.pnl, 0);

  const resetFilters = () => {
    setPairFilter('all');
    setSideFilter('all');
    setSessionFilter('all');
    setStrategyFilter('all');
    setOutcome('all');
    setSearch('');
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header Controls */}
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Trade Journal</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {activeAccount.name} · {accountTrades.length} logged executions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowColumns((v) => !v);
              setShowFilters(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              showColumns
                ? 'bg-blue-soft text-on-blue-soft border-blue-accent/40'
                : 'bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <Columns3 className="w-4 h-4" />
            <span>Fields</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowFilters((v) => !v);
              setShowColumns(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              showFilters
                ? 'bg-blue-soft text-on-blue-soft border-blue-accent/40'
                : 'bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>
      </Reveal>

      {/* Expandable Field Customizer */}
      {showColumns && (
        <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Customize Trade Fields</span>
            <button
              type="button"
              onClick={() => setShowColumns(false)}
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { key: 'id' as const, label: 'Trade ID' },
              { key: 'prices' as const, label: 'Entry / Exit' },
              { key: 'lot' as const, label: 'Lot Size' },
              { key: 'risk' as const, label: 'Risk % & $' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low cursor-pointer text-xs font-medium"
              >
                <input
                  type="checkbox"
                  checked={cols[item.key]}
                  onChange={() => setCols((c) => ({ ...c, [item.key]: !c[item.key] }))}
                  className="rounded text-emerald-accent focus:ring-0"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Expandable Filters Panel */}
      {showFilters && (
        <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Filter Trades</span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-blue-accent hover:underline"
            >
              Reset All
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Currency Pair
              </span>
              <select
                value={pairFilter}
                onChange={(e) => {
                  setPairFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2 text-xs"
              >
                <option value="all">All Pairs</option>
                <option value="EUR/USD">EUR/USD</option>
                <option value="GBP/USD">GBP/USD</option>
                <option value="USD/JPY">USD/JPY</option>
                <option value="XAU/USD">XAU/USD</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Direction
              </span>
              <select
                value={sideFilter}
                onChange={(e) => {
                  setSideFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2 text-xs"
              >
                <option value="all">Buy &amp; Sell</option>
                <option value="BUY">Buy Only</option>
                <option value="SELL">Sell Only</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Session
              </span>
              <select
                value={sessionFilter}
                onChange={(e) => {
                  setSessionFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2 text-xs"
              >
                <option value="all">All Sessions</option>
                <option value="LDN">London (LDN)</option>
                <option value="NY AM">NY AM</option>
                <option value="NY PM">NY PM</option>
                <option value="Asian">Asian</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Strategy / Setup
              </span>
              <select
                value={strategyFilter}
                onChange={(e) => {
                  setStrategyFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-2 text-xs"
              >
                <option value="all">All Strategies</option>
                <option value="Silver Bullet">Silver Bullet</option>
                <option value="Liquidity Sweep + FVG">Liquidity Sweep + FVG</option>
                <option value="Breaker Block">Breaker Block</option>
                <option value="OTE + MSS">OTE + MSS</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Search, Sort & Outcome Segmented Bar */}
      <Reveal delay={0.08} duration={0.9} distance={22}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search pair, ID, strategy..."
              aria-label="Search trades"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:border-blue-accent focus:outline-none"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            aria-label="Sort trades"
            className="px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
          >
            <option value="newest">Newest</option>
            <option value="pnl-desc">Highest P&amp;L</option>
            <option value="r-desc">Highest R</option>
            <option value="pips-desc">Most Pips</option>
          </select>
        </div>

        <div
          role="tablist"
          aria-label="Filter by outcome"
          className="inline-grid grid-cols-4 gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant self-start"
        >
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'win', label: `Wins (${counts.win})` },
              { id: 'loss', label: `Loss (${counts.loss})` },
              { id: 'be', label: `BE (${counts.be})` },
            ] as { id: OutcomeFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={outcome === tab.id}
              onClick={() => {
                setOutcome(tab.id);
                setPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                outcome === tab.id
                  ? 'bg-light-surface-container-low/88 dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      </Reveal>

      {/* Summary Strip */}
      <Reveal delay={0.14} duration={0.9} distance={20}>
      <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 flex items-center justify-between text-xs">
        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
          Showing {paged.length ? (safePage - 1) * pageSize + 1 : 0}–
          {(safePage - 1) * pageSize + paged.length} of {filtered.length} trades
        </span>
        <span
          className={`font-mono font-semibold ${
            netFilteredPnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
          }`}
        >
          Net {formatCurrency(netFilteredPnl, sym, true)}
        </span>
      </div>
      </Reveal>

      {/* Empty State */}
      <Reveal delay={0.18} duration={1.0} distance={26}>
      {!paged.length ? (
        <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center flex flex-col items-center gap-3">
          <p className="font-display font-semibold text-base">No matching trades</p>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Adjust your filters or log a new trade execution.
          </p>
          <div className="flex gap-2 mt-1">
            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-2 rounded-lg border border-light-outline dark:border-dark-outline text-xs font-semibold"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={openNewTradeModal}
              className="px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold"
            >
              Log Trade
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cols.id && <th className="py-3 px-4">ID</th>}
                  <th className="py-3 px-4">Pair / Side</th>
                  <th className="py-3 px-4">Strategy &amp; Session</th>
                  {cols.prices && <th className="py-3 px-4">Entry → Exit</th>}
                  {cols.lot && <th className="py-3 px-4">Lots</th>}
                  {cols.risk && <th className="py-3 px-4">Risk</th>}
                  <th className="py-3 px-4 text-right">R / Pips</th>
                  <th className="py-3 px-4 text-right">Net P&amp;L</th>
                  <th className="py-3 px-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-sm">
                {paged.map((t) => {
                  const pnlColor =
                    t.pnl > 0
                      ? 'text-emerald-accent'
                      : t.pnl < 0
                      ? 'text-loss-red'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
                  return (
                    <tr
                      key={t.id}
                      onClick={() => openTradeDetail(t.id)}
                      className="cursor-pointer hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
                    >
                      {cols.id && (
                        <td className="py-3 px-4 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          #{t.id}
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-semibold">{t.pair}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                              t.side === 'BUY'
                                ? 'bg-emerald-soft text-on-emerald-soft'
                                : 'bg-loss-soft text-on-loss-soft'
                            }`}
                          >
                            {t.side}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-sm">{t.strategy}</div>
                        <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {t.session} · {t.date}
                        </div>
                      </td>
                      {cols.prices && (
                        <td className="py-3 px-4 font-mono text-xs">
                          {formatPrice(t.entry, t.pair)} → {formatPrice(t.exit, t.pair)}
                        </td>
                      )}
                      {cols.lot && <td className="py-3 px-4 font-mono text-xs">{t.lot.toFixed(2)}</td>}
                      {cols.risk && (
                        <td className="py-3 px-4 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {t.riskPct.toFixed(2)}% ({sym}
                          {t.riskAmt.toFixed(0)})
                        </td>
                      )}
                      <td className={`py-3 px-4 text-right font-mono text-xs font-semibold ${pnlColor}`}>
                        <div>{formatR(t.r)}</div>
                        <div className="text-[11px] opacity-80">{formatPips(t.pips)}</div>
                      </td>
                      <td className={`py-3 px-4 text-right font-mono font-semibold ${pnlColor}`}>
                        {formatCurrency(t.pnl, sym, true)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditTradeModal(t);
                          }}
                          aria-label={`Edit ${t.id}`}
                          className="p-1.5 rounded-lg hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden flex flex-col gap-2.5">
            {paged.map((t) => {
              const pnlColor =
                t.pnl > 0
                  ? 'text-emerald-accent'
                  : t.pnl < 0
                  ? 'text-loss-red'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
              const metaParts: string[] = [];
              if (cols.prices)
                metaParts.push(`${formatPrice(t.entry, t.pair)} → ${formatPrice(t.exit, t.pair)}`);
              if (cols.lot) metaParts.push(`${t.lot.toFixed(2)} lots`);
              if (cols.risk) metaParts.push(`${t.riskPct.toFixed(2)}% (${sym}${t.riskAmt.toFixed(0)})`);

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openTradeDetail(t.id)}
                  className="w-full text-left rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {cols.id && (
                        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          #{t.id}
                        </span>
                      )}
                      <span className="font-display font-semibold text-base">{t.pair}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          t.side === 'BUY'
                            ? 'bg-emerald-soft text-on-emerald-soft'
                            : 'bg-loss-soft text-on-loss-soft'
                        }`}
                      >
                        {t.side}
                      </span>
                    </div>
                    <span className={`font-mono text-sm font-semibold ${pnlColor}`}>
                      {formatCurrency(t.pnl, sym, true)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="truncate">
                      {t.strategy} · {t.session} · {t.date}
                    </span>
                    <span className={`font-mono font-semibold shrink-0 ${pnlColor}`}>
                      {formatR(t.r)} ({formatPips(t.pips)})
                    </span>
                  </div>
                  {metaParts.length > 0 && (
                    <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {metaParts.join(' · ')}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
      </Reveal>

      {/* Pagination */}
      <Reveal delay={0.1} duration={0.85} distance={18}>
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 text-xs font-semibold disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>
        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 text-xs font-semibold disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      </Reveal>
    </div>
  );
};
