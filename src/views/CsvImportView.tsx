import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Trade } from '../types';
import { Reveal } from '../components/ScrollReveal';

export const CsvImportView: React.FC = () => {
  const { state, activeAccount, importCsvTrades, setActiveView } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);

  const handleSampleImport = () => {
    const sampleRows: Omit<Trade, 'id'>[] = [
      {
        accountId: activeAccount.id,
        pair: 'EUR/USD',
        side: 'BUY',
        entry: 1.0812,
        exit: 1.0854,
        sl: 1.0794,
        tp: 1.0854,
        lot: 2.0,
        riskPct: 0.5,
        riskAmt: 500,
        commission: -12,
        swap: 0,
        pips: 42,
        pnl: 840,
        r: 2.3,
        strategy: 'Silver Bullet',
        confluences: ['Silver Bullet', 'FVG'],
        session: 'NY AM',
        date: 'Dec 01, 14:05',
        isoDate: '2026-12-01',
        status: 'Closed',
        outcome: 'win',
        preTradeState: 'Calm & Focused',
        followedPlan: true,
        confidence: 9,
        notes: 'Imported via FTMO CSV batch.',
      },
      {
        accountId: activeAccount.id,
        pair: 'GBP/USD',
        side: 'SELL',
        entry: 1.266,
        exit: 1.2632,
        sl: 1.2678,
        tp: 1.2632,
        lot: 1.5,
        riskPct: 0.4,
        riskAmt: 400,
        commission: -9,
        swap: 0,
        pips: 28,
        pnl: 420,
        r: 1.6,
        strategy: 'Liquidity Sweep + FVG',
        confluences: ['Liquidity Sweep', 'FVG'],
        session: 'LDN',
        date: 'Dec 01, 08:40',
        isoDate: '2026-12-01',
        status: 'Closed',
        outcome: 'win',
        preTradeState: 'Calm & Focused',
        followedPlan: true,
        confidence: 8,
        notes: 'Imported via FTMO CSV batch.',
      },
    ];
    const res = importCsvTrades('ftmo_dec_sample.csv', sampleRows);
    setLastSummary(`Imported ${res.imported} executions (${res.duplicates} duplicates skipped).`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const dataLines = lines.length > 1 ? lines.slice(1) : lines;
      const parsed: Omit<Trade, 'id'>[] = dataLines.slice(0, 25).map((line, i) => {
        const cols = line.split(',').map((c) => c.trim());
        const pair = cols[0] || 'EUR/USD';
        const side = cols[1]?.toUpperCase() === 'SELL' ? 'SELL' : 'BUY';
        const pnl = parseFloat(cols[2]) || (i % 2 === 0 ? 460 : -220);
        return {
          accountId: activeAccount.id,
          pair,
          side,
          entry: 1.084,
          exit: 1.086,
          sl: 1.082,
          tp: 1.088,
          lot: 1.5,
          riskPct: 0.5,
          riskAmt: 500,
          commission: -9,
          swap: 0,
          pips: pnl >= 0 ? 30 : -15,
          pnl,
          r: pnl >= 0 ? 1.8 : -1.0,
          strategy: 'Silver Bullet',
          confluences: ['MSS', 'FVG'],
          session: 'NY AM',
          date: 'Dec 01, 15:00',
          isoDate: '2026-12-01',
          status: 'Closed',
          outcome: pnl > 0 ? 'win' : pnl < 0 ? 'loss' : 'be',
          preTradeState: 'Calm & Focused',
          followedPlan: true,
          confidence: 8,
          notes: `Imported from ${file.name}.`,
        };
      });

      const res = importCsvTrades(file.name, parsed);
      setLastSummary(`Imported ${res.imported} executions from ${file.name}.`);
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <Reveal duration={0.85} distance={20}>
      <div>
        <h1 className="font-display font-semibold text-xl">CSV Trade Import</h1>
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Upload broker statement exports from FTMO, cTrader, or MetaTrader into {activeAccount.shortName}
        </p>
      </div>
      </Reveal>

      {/* Upload Zone */}
      <Reveal delay={0.08} duration={0.95} distance={24}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-dashed border-light-outline dark:border-dark-outline p-8 flex flex-col items-center text-center gap-3">
        <Upload className="w-8 h-8 text-blue-accent" />
        <div>
          <h2 className="font-display font-semibold text-base">Select Broker CSV File</h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Supports standard CSV columns (Pair, Side, Net P&amp;L) with automatic duplicate protection
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 rounded-lg bg-blue-accent text-on-blue-accent text-xs font-semibold hover:opacity-90"
          >
            Choose CSV File
          </button>
          <button
            type="button"
            onClick={handleSampleImport}
            className="px-4 py-2 rounded-lg bg-emerald-soft text-on-emerald-soft text-xs font-semibold hover:opacity-90"
          >
            Load Sample FTMO Statement
          </button>
        </div>

        {lastSummary && (
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-soft/60 text-on-emerald-soft text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>{lastSummary}</span>
            <button
              type="button"
              onClick={() => setActiveView('journal')}
              className="underline font-semibold ml-1"
            >
              View Journal
            </button>
          </div>
        )}
      </section>
      </Reveal>

      {/* Import History */}
      <Reveal delay={0.16} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-accent" />
          <h2 className="font-display font-semibold text-base">Import History</h2>
        </div>
        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {state.imports.map((imp) => (
            <div key={imp.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm">
              <div>
                <div className="font-mono font-semibold text-xs sm:text-sm">{imp.filename}</div>
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {imp.timestamp} · {imp.duplicatesSkipped} duplicates skipped
                </div>
              </div>
              <div className="text-right">
                <span className="px-2 py-0.5 rounded bg-emerald-soft text-on-emerald-soft font-mono text-xs font-semibold">
                  +{imp.importedCount} trades
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
      </Reveal>
    </div>
  );
};
