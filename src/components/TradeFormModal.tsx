import React, { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ICT_CONFLUENCES } from '../data/seedData';
import { TradeSide, TradeStatus } from '../types';

export const TradeFormModal: React.FC = () => {
  const {
    state,
    tradeModalState,
    closeTradeModal,
    saveTrade,
    deleteTrade,
    activeAccount,
    setActiveView,
  } = useApp();

  const editing = tradeModalState.editingTrade;

  const [accountId, setAccountId] = useState(activeAccount.id);
  const [pair, setPair] = useState('EUR/USD');
  const [side, setSide] = useState<TradeSide>('BUY');
  const [session, setSession] = useState<'NY AM' | 'LDN' | 'NY PM' | 'Asian'>('NY AM');
  const [status, setStatus] = useState<TradeStatus>('Closed');
  const [strategy, setStrategy] = useState('Silver Bullet');
  const [entry, setEntry] = useState('1.08420');
  const [exit, setExit] = useState('1.08940');
  const [sl, setSl] = useState('1.08200');
  const [tp, setTp] = useState('1.08940');
  const [lot, setLot] = useState('2.35');
  const [riskPct, setRiskPct] = useState('0.50');
  const [confluences, setConfluences] = useState<string[]>(['Silver Bullet', 'MSS', 'FVG']);
  const [preTradeState, setPreTradeState] = useState<
    'Calm & Focused' | 'FOMO' | 'Hesitant' | 'Impatient'
  >('Calm & Focused');
  const [followedPlan, setFollowedPlan] = useState(true);
  const [notes, setNotes] = useState(
    'Waited for London low sweep + 15m MSS before entering M5 FVG.'
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    if (editing) {
      setAccountId(editing.accountId);
      setPair(editing.pair);
      setSide(editing.side);
      setSession(editing.session);
      setStatus(editing.status);
      setStrategy(editing.strategy);
      setEntry(String(editing.entry));
      setExit(String(editing.exit));
      setSl(String(editing.sl));
      setTp(String(editing.tp));
      setLot(String(editing.lot));
      setRiskPct(String(editing.riskPct));
      setConfluences(editing.confluences);
      setPreTradeState(editing.preTradeState);
      setFollowedPlan(editing.followedPlan);
      setNotes(editing.notes);
    } else {
      setAccountId(activeAccount.id);
      setPair('EUR/USD');
      setSide('BUY');
      setSession('NY AM');
      setStatus('Closed');
      setStrategy('Silver Bullet');
      setEntry('1.08420');
      setExit('1.08940');
      setSl('1.08200');
      setTp('1.08940');
      setLot('2.35');
      setRiskPct(String(activeAccount.maxRiskPerTradePct));
      setConfluences(['Silver Bullet', 'MSS', 'FVG']);
      setPreTradeState('Calm & Focused');
      setFollowedPlan(true);
      setNotes('Waited for London low sweep + 15m MSS before entering M5 FVG.');
    }
  }, [editing, activeAccount, tradeModalState.open]);

  if (!tradeModalState.open) return null;

  const entryNum = parseFloat(entry) || 0;
  const exitNum = parseFloat(exit) || 0;
  const slNum = parseFloat(sl) || 0;
  const tpNum = parseFloat(tp) || 0;
  const lotNum = parseFloat(lot) || 0;
  const riskPctNum = parseFloat(riskPct) || 0;

  const pipMultiplier = pair.includes('JPY') ? 100 : pair.includes('XAU') ? 10 : 10000;
  const pipValuePerStdLot = pair.includes('JPY') ? 6.8 : 10;
  const rawDiff = side === 'BUY' ? exitNum - entryNum : entryNum - exitNum;
  const calcPips = +(rawDiff * pipMultiplier).toFixed(1);
  const slPips = Math.max(1, Math.abs(entryNum - slNum) * pipMultiplier);
  const accObj = state.accounts.find((a) => a.id === accountId) || activeAccount;
  const riskAmt = +((accObj.initialBalance * riskPctNum) / 100).toFixed(2);
  const calcPnl = +(calcPips * lotNum * pipValuePerStdLot).toFixed(2);
  const calcR = +(calcPips / slPips).toFixed(1);

  const toggleConfluence = (tag: string) => {
    setConfluences((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (saveStatus: TradeStatus) => {
    const finalStatus = saveStatus;
    const outcome = calcPnl > 1 ? 'win' : calcPnl < -1 ? 'loss' : 'be';
    saveTrade({
      id: editing?.id,
      accountId,
      pair,
      side,
      entry: entryNum,
      exit: exitNum,
      sl: slNum,
      tp: tpNum,
      lot: lotNum,
      riskPct: riskPctNum,
      riskAmt,
      commission: +(-lotNum * 6).toFixed(2),
      swap: 0,
      pips: calcPips,
      pnl: calcPnl,
      r: calcR,
      strategy,
      confluences,
      session,
      date: editing?.date || 'Dec 01, 16:20',
      isoDate: editing?.isoDate || '2026-12-01',
      status: finalStatus,
      outcome,
      preTradeState,
      followedPlan,
      mistakeTag: followedPlan ? undefined : 'Early Entry Before MSS',
      confidence: followedPlan ? 9 : 6,
      notes,
    });
    closeTradeModal();
  };

  const handleDelete = () => {
    if (!editing) return;
    deleteTrade(editing.id);
    closeTradeModal();
    setActiveView('journal');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-surface/80 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editing ? `Edit ${editing.id}` : 'Log New Trade'}
      onClick={closeTradeModal}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] rounded-t-2xl sm:rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-base">
              {editing ? `Edit #${editing.id}` : 'Log New Trade'}
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Execution parameters, ICT confluences, and discipline audit
            </p>
          </div>
          <div className="flex items-center gap-2">
            {editing && (
              <button
                type="button"
                onClick={() => (confirmDelete ? handleDelete() : setConfirmDelete(true))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  confirmDelete
                    ? 'bg-loss-red text-white'
                    : 'bg-loss-soft text-on-loss-soft hover:opacity-90'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{confirmDelete ? 'Confirm Delete' : 'Delete'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={closeTradeModal}
              aria-label="Close modal"
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 overflow-y-auto flex flex-col gap-5">
          {/* Live Calculated Outcome Strip */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Estimated Net P&amp;L
              </div>
              <div
                className={`font-mono font-semibold text-base mt-0.5 ${
                  calcPnl > 0
                    ? 'text-emerald-accent'
                    : calcPnl < 0
                    ? 'text-loss-red'
                    : 'text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {calcPnl >= 0 ? '+' : '-'}${Math.abs(calcPnl).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Pips
              </div>
              <div
                className={`font-mono font-semibold text-base mt-0.5 ${
                  calcPips >= 0 ? 'text-emerald-accent' : 'text-loss-red'
                }`}
              >
                {calcPips >= 0 ? '+' : ''}
                {calcPips.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                R Multiple
              </div>
              <div className="font-mono font-semibold text-base text-blue-accent mt-0.5">
                {calcR >= 0 ? '+' : ''}
                {calcR.toFixed(1)}R
              </div>
            </div>
          </div>

          {/* A. Basic Information */}
          <section className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold text-emerald-accent">A. Basic Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Account
                </span>
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  {state.accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.type})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Currency Pair
                </span>
                <select
                  value={pair}
                  onChange={(e) => setPair(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="EUR/USD">EUR/USD</option>
                  <option value="GBP/USD">GBP/USD</option>
                  <option value="USD/JPY">USD/JPY</option>
                  <option value="XAU/USD">XAU/USD</option>
                </select>
              </label>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Direction
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => setSide('BUY')}
                    className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      side === 'BUY'
                        ? 'bg-emerald-soft text-on-emerald-soft'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    BUY
                  </button>
                  <button
                    type="button"
                    onClick={() => setSide('SELL')}
                    className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      side === 'SELL'
                        ? 'bg-loss-soft text-on-loss-soft'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    SELL
                  </button>
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Session
                </span>
                <select
                  value={session}
                  onChange={(e) =>
                    setSession(e.target.value as 'NY AM' | 'LDN' | 'NY PM' | 'Asian')
                  }
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="NY AM">NY AM</option>
                  <option value="LDN">London (LDN)</option>
                  <option value="NY PM">NY PM</option>
                  <option value="Asian">Asian</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Strategy
                </span>
                <select
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="Silver Bullet">Silver Bullet</option>
                  <option value="Liquidity Sweep + FVG">Liquidity Sweep + FVG</option>
                  <option value="OTE + MSS">OTE + MSS</option>
                  <option value="Breaker Block">Breaker Block</option>
                </select>
              </label>
            </div>
          </section>

          {/* B. Execution Parameters */}
          <section className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold text-emerald-accent">
              B. Entry &amp; Exit Execution
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Entry Price
                </span>
                <input
                  type="number"
                  step="0.0001"
                  value={entry}
                  onChange={(e) => setEntry(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Exit Price
                </span>
                <input
                  type="number"
                  step="0.0001"
                  value={exit}
                  onChange={(e) => setExit(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Lot Size
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={lot}
                  onChange={(e) => setLot(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Stop Loss
                </span>
                <input
                  type="number"
                  step="0.0001"
                  value={sl}
                  onChange={(e) => setSl(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Take Profit
                </span>
                <input
                  type="number"
                  step="0.0001"
                  value={tp}
                  onChange={(e) => setTp(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Risk % (${riskAmt.toFixed(0)})
                </span>
                <input
                  type="number"
                  step="0.05"
                  value={riskPct}
                  onChange={(e) => setRiskPct(e.target.value)}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
                />
              </label>
            </div>
          </section>

          {/* C. ICT Confluences & Psychology */}
          <section className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold text-blue-accent">
              C. ICT Confluences &amp; Psychology
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {ICT_CONFLUENCES.map((tag) => {
                const selected = confluences.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleConfluence(tag)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-blue-soft text-on-blue-soft border-blue-accent/40'
                        : 'bg-light-surface-container dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pre-Trade State
                </span>
                <select
                  value={preTradeState}
                  onChange={(e) =>
                    setPreTradeState(
                      e.target.value as 'Calm & Focused' | 'FOMO' | 'Hesitant' | 'Impatient'
                    )
                  }
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="Calm & Focused">Calm &amp; Focused</option>
                  <option value="FOMO">FOMO</option>
                  <option value="Hesitant">Hesitant</option>
                  <option value="Impatient">Impatient</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Followed Plan?
                </span>
                <select
                  value={followedPlan ? 'yes' : 'no'}
                  onChange={(e) => setFollowedPlan(e.target.value === 'yes')}
                  className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
                >
                  <option value="yes">Yes — 100% Plan</option>
                  <option value="no">No — Early Entry / Rule Break</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Review Notes
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What went well? What will I improve next session?"
                className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
              />
            </label>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => (editing ? closeTradeModal() : handleSubmit('Draft'))}
            className="py-2.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-semibold text-sm hover:opacity-90"
          >
            {editing ? 'Cancel' : 'Save as Draft'}
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(status === 'Draft' ? 'Closed' : status)}
            className="py-2.5 rounded-lg bg-emerald-accent text-on-emerald-accent font-semibold text-sm hover:opacity-90"
          >
            {editing ? 'Update Trade' : 'Save Trade'}
          </button>
        </div>
      </div>
    </div>
  );
};
