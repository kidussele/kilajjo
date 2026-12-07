import React, { useState } from 'react';
import { ArrowLeft, Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/format';
import { Reveal } from '../components/ScrollReveal';

const PAIR_CONFIG: Record<string, { pipValuePerLot: number; defaultSl: number; label: string }> = {
  'EUR/USD': { pipValuePerLot: 10.0, defaultSl: 18, label: 'EUR/USD · Major' },
  'GBP/USD': { pipValuePerLot: 10.0, defaultSl: 22, label: 'GBP/USD · Major' },
  'USD/JPY': { pipValuePerLot: 6.75, defaultSl: 25, label: 'USD/JPY · Major' },
  'XAU/USD': { pipValuePerLot: 10.0, defaultSl: 45, label: 'XAU/USD · Gold' },
};

export const CalculatorView: React.FC = () => {
  const { activeAccount, setActiveView, openNewTradeModal } = useApp();

  const [pair, setPair] = useState('EUR/USD');
  const [balance, setBalance] = useState(String(activeAccount.balance));
  const [riskPct, setRiskPct] = useState(String(activeAccount.maxRiskPerTradePct));
  const [stopPips, setStopPips] = useState('18');
  const [targetR, setTargetR] = useState('2.5');

  const balNum = Math.max(0, parseFloat(balance) || 0);
  const riskNum = Math.max(0, parseFloat(riskPct) || 0);
  const slNum = Math.max(1, parseFloat(stopPips) || 1);
  const rNum = Math.max(0.5, parseFloat(targetR) || 1);

  const cfg = PAIR_CONFIG[pair] || PAIR_CONFIG['EUR/USD'];
  const riskDollars = (balNum * riskNum) / 100;
  const lotSize = riskDollars / (slNum * cfg.pipValuePerLot);
  const units = Math.round(lotSize * (pair.includes('XAU') ? 100 : 100000));
  const potentialProfit = riskDollars * rNum;
  const sym = activeAccount.symbol;

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <Reveal duration={0.85} distance={20}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('risk')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Risk Desk</span>
          </button>
          <div>
            <h1 className="font-display font-semibold text-xl">Position Size Calculator</h1>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Precision lot sizing aligned with {activeAccount.shortName} risk limits
            </p>
          </div>
        </div>
      </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inputs */}
        <Reveal className="lg:col-span-7 flex" duration={1.0} distance={26}>
        <section className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-accent" />
            <h2 className="font-display font-semibold text-base">Trade Parameters</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Instrument
              </span>
              <select
                value={pair}
                onChange={(e) => {
                  const next = e.target.value;
                  setPair(next);
                  setStopPips(String(PAIR_CONFIG[next]?.defaultSl ?? 20));
                }}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm font-medium"
              >
                {Object.entries(PAIR_CONFIG).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Account Equity ({sym})
              </span>
              <input
                type="number"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Risk Percentage (%)
              </span>
              <input
                type="number"
                step="0.05"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
              />
              <div className="flex gap-1.5 mt-1">
                {['0.25', '0.50', '0.75', '1.00'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRiskPct(preset)}
                    className={`flex-1 py-1 rounded text-xs font-mono font-semibold border transition-colors ${
                      parseFloat(riskPct) === parseFloat(preset)
                        ? 'bg-emerald-soft text-on-emerald-soft border-emerald-accent/40'
                        : 'bg-light-surface-container dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Stop Loss Distance (Pips)
              </span>
              <input
                type="number"
                step="1"
                value={stopPips}
                onChange={(e) => setStopPips(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Target Reward Multiple (R)
              </span>
              <input
                type="number"
                step="0.5"
                value={targetR}
                onChange={(e) => setTargetR(e.target.value)}
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
              />
            </label>
          </div>
        </section>
        </Reveal>

        {/* Result Output */}
        <Reveal className="lg:col-span-5 flex" delay={0.14} duration={1.0} distance={26}>
        <section className="w-full rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Recommended Lot Size
              </span>
              <div className="font-display font-bold text-4xl font-mono text-emerald-accent mt-1">
                {lotSize.toFixed(2)} <span className="text-base font-normal">lots</span>
              </div>
              <div className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {units.toLocaleString('en-US')} units · {sym}
                {cfg.pipValuePerLot.toFixed(2)}/pip per std lot
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Capital at Risk
                </div>
                <div className="font-mono font-semibold text-base text-loss-red mt-0.5">
                  -{formatCurrency(riskDollars, sym)}
                </div>
              </div>
              <div>
                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Target Gain ({rNum.toFixed(1)}R)
                </div>
                <div className="font-mono font-semibold text-base text-emerald-accent mt-0.5">
                  +{formatCurrency(potentialProfit, sym)}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openNewTradeModal}
            className="w-full py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
          >
            Log Trade with Position
          </button>
        </section>
        </Reveal>
      </div>
    </div>
  );
};
