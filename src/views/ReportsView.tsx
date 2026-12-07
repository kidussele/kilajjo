import React from 'react';
import { FileSpreadsheet, Printer, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';
import { Reveal } from '../components/ScrollReveal';

export const ReportsView: React.FC = () => {
  const { activeAccount, accountTrades, showToast } = useApp();
  const sym = activeAccount.symbol;

  const handleExportCsv = () => {
    const header = 'ID,Account,Pair,Side,Strategy,Session,Entry,Exit,Lots,Pips,R,NetPnL,Date';
    const rows = accountTrades.map((t) =>
      [
        t.id,
        `"${activeAccount.name}"`,
        t.pair,
        t.side,
        `"${t.strategy}"`,
        t.session,
        t.entry,
        t.exit,
        t.lot,
        t.pips,
        t.r,
        t.pnl,
        `"${t.date}"`,
      ].join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kilajo_${activeAccount.id}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV trade ledger');
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <Reveal duration={0.85} distance={20}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="font-display font-semibold text-xl">Reports &amp; Export</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Download tax-ready CSV ledgers or print an institutional performance tear-sheet
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            <Printer className="w-4 h-4" />
            <span>Print Tear Sheet</span>
          </button>
        </div>
      </div>
      </Reveal>

      {/* Printable Tear Sheet */}
      <Reveal delay={0.12} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-6 h-6 text-emerald-accent" />
            <div>
              <h2 className="font-display font-bold text-lg">KILAJO Institutional Tear Sheet</h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeAccount.name} · {activeAccount.brokerMeta}
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Dec 01, 2026
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Account Equity
            </div>
            <div className="font-mono font-bold text-lg mt-0.5">
              {formatCurrency(activeAccount.equity, sym)}
            </div>
          </div>
          <div>
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Net Profit
            </div>
            <div className="font-mono font-bold text-lg text-emerald-accent mt-0.5">
              {formatCurrency(activeAccount.totalPnl, sym, true)}
            </div>
          </div>
          <div>
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Return %
            </div>
            <div className="font-mono font-bold text-lg text-blue-accent mt-0.5">
              +{activeAccount.pnlPct.toFixed(2)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Discipline Score
            </div>
            <div className="font-mono font-bold text-lg mt-0.5">
              {activeAccount.disciplineScore} / 100
            </div>
          </div>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Pair</th>
                <th className="py-2 pr-3">Side</th>
                <th className="py-2 pr-3">Strategy</th>
                <th className="py-2 pr-3 text-right">R</th>
                <th className="py-2 text-right">Net P&amp;L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono">
              {accountTrades.map((t) => (
                <tr key={t.id}>
                  <td className="py-2 pr-3">#{t.id}</td>
                  <td className="py-2 pr-3 font-sans font-semibold">{t.pair}</td>
                  <td className="py-2 pr-3">{t.side}</td>
                  <td className="py-2 pr-3 font-sans">{t.strategy}</td>
                  <td className="py-2 pr-3 text-right">
                    {t.r > 0 ? '+' : ''}
                    {t.r.toFixed(1)}R
                  </td>
                  <td
                    className={`py-2 text-right font-semibold ${
                      t.pnl >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                    }`}
                  >
                    {formatCurrency(t.pnl, sym, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </Reveal>
    </div>
  );
};
