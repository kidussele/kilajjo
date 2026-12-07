import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  TradingAccount,
  Trade,
  Strategy,
  PropChallenge,
  BacktestProject,
  BacktestSetup,
  Mt5PendingTrade,
  ImportRecord,
  NotificationItem,
  ChecklistItem,
  UserSettings,
  ViewId,
} from '../types';
import {
  INITIAL_ACCOUNTS,
  INITIAL_TRADES,
  INITIAL_STRATEGIES,
  INITIAL_PROP_CHALLENGES,
  INITIAL_BACKTESTS,
  INITIAL_MT5_PENDING,
  INITIAL_IMPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_CHECKLIST,
  INITIAL_SETTINGS,
} from '../data/seedData';

interface PersistedState {
  theme: 'dark' | 'light';
  accounts: TradingAccount[];
  activeAccountId: string;
  trades: Trade[];
  strategies: Strategy[];
  propChallenges: PropChallenge[];
  backtests: BacktestProject[];
  mt5Pending: Mt5PendingTrade[];
  imports: ImportRecord[];
  notifications: NotificationItem[];
  checklist: ChecklistItem[];
  postTradeAudit: {
    followedPlan: boolean;
    enteredEarly: boolean;
    movedStop: boolean;
    overtraded: boolean;
  };
  settings: UserSettings;
}

const STORAGE_KEY = 'kilajo_workspace_v1';

const DEFAULT_STATE: PersistedState = {
  theme: 'dark',
  accounts: INITIAL_ACCOUNTS,
  activeAccountId: INITIAL_ACCOUNTS[0].id,
  trades: INITIAL_TRADES,
  strategies: INITIAL_STRATEGIES,
  propChallenges: INITIAL_PROP_CHALLENGES,
  backtests: INITIAL_BACKTESTS,
  mt5Pending: INITIAL_MT5_PENDING,
  imports: INITIAL_IMPORTS,
  notifications: INITIAL_NOTIFICATIONS,
  checklist: INITIAL_CHECKLIST,
  postTradeAudit: {
    followedPlan: true,
    enteredEarly: false,
    movedStop: false,
    overtraded: false,
  },
  settings: INITIAL_SETTINGS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      accounts: parsed.accounts?.length ? parsed.accounts : DEFAULT_STATE.accounts,
      trades: parsed.trades?.length ? parsed.trades : DEFAULT_STATE.trades,
      strategies: parsed.strategies?.length ? parsed.strategies : DEFAULT_STATE.strategies,
      propChallenges: parsed.propChallenges?.length
        ? parsed.propChallenges
        : DEFAULT_STATE.propChallenges,
      backtests: parsed.backtests?.length ? parsed.backtests : DEFAULT_STATE.backtests,
      checklist: parsed.checklist?.length ? parsed.checklist : DEFAULT_STATE.checklist,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue {
  state: PersistedState;
  activeView: ViewId;
  setActiveView: (view: ViewId) => void;
  selectedTradeId: string | null;
  openTradeDetail: (tradeId: string) => void;
  selectedStrategyId: string | null;
  openStrategyDetail: (strategyId: string) => void;
  selectedChallengeId: string | null;
  openChallengeDetail: (challengeId: string) => void;
  selectedBacktestId: string | null;
  openBacktestDetail: (projectId: string) => void;
  tradeModalState: { open: boolean; editingTrade: Trade | null };
  openNewTradeModal: () => void;
  openEditTradeModal: (trade: Trade) => void;
  closeTradeModal: () => void;
  activeAccount: TradingAccount;
  accountTrades: Trade[];
  unreadCount: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  toggleTheme: () => void;
  setActiveAccountId: (id: string) => void;
  addAccount: (acc: Omit<TradingAccount, 'id'>) => void;
  saveTrade: (trade: Omit<Trade, 'id'> & { id?: string }) => void;
  deleteTrade: (tradeId: string) => void;
  addStrategy: (strategy: Omit<Strategy, 'id'>) => void;
  addPropChallenge: (challenge: Omit<PropChallenge, 'id'>) => void;
  addBacktestProject: (project: Omit<BacktestProject, 'id' | 'setups'>) => void;
  addBacktestSetup: (projectId: string, setup: Omit<BacktestSetup, 'id'>) => void;
  approveMt5Trades: () => void;
  importCsvTrades: (filename: string, rows: Omit<Trade, 'id'>[]) => { imported: number; duplicates: number };
  clearNotifications: () => void;
  markNotificationRead: (id: string) => void;
  toggleChecklistItem: (id: string) => void;
  togglePostAudit: (key: keyof PersistedState['postTradeAudit']) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetDemoWorkspace: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(INITIAL_TRADES[0].id);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string | null>(INITIAL_STRATEGIES[0].id);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(
    INITIAL_PROP_CHALLENGES[0].id
  );
  const [selectedBacktestId, setSelectedBacktestId] = useState<string | null>(INITIAL_BACKTESTS[0].id);
  const [tradeModalState, setTradeModalState] = useState<{ open: boolean; editingTrade: Trade | null }>({
    open: false,
    editingTrade: null,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setActiveAccountId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeAccountId: id }));
  }, []);

  const addAccount = useCallback(
    (acc: Omit<TradingAccount, 'id'>) => {
      const id = 'acc-' + Date.now();
      setState((prev) => ({
        ...prev,
        accounts: [...prev.accounts, { ...acc, id }],
        activeAccountId: id,
      }));
      showToast(`Added ${acc.name}`);
    },
    [showToast]
  );

  const saveTrade = useCallback(
    (payload: Omit<Trade, 'id'> & { id?: string }) => {
      setState((prev) => {
        const isEdit = Boolean(payload.id);
        let updatedTrades: Trade[];
        let pnlDelta = payload.pnl;
        let wasExisting = false;

        if (isEdit && payload.id) {
          const existing = prev.trades.find((t) => t.id === payload.id);
          if (existing) {
            wasExisting = true;
            pnlDelta = payload.pnl - existing.pnl;
            updatedTrades = prev.trades.map((t) =>
              t.id === payload.id ? ({ ...payload, id: existing.id } as Trade) : t
            );
          } else {
            updatedTrades = [{ ...(payload as Trade), id: payload.id }, ...prev.trades];
          }
        } else {
          const maxNum = prev.trades.reduce((max, t) => {
            const match = t.id.match(/\d+/);
            return match ? Math.max(max, parseInt(match[0], 10)) : max;
          }, 1042);
          const newTrade: Trade = {
            ...(payload as Omit<Trade, 'id'>),
            id: `TR-${maxNum + 1}`,
          };
          updatedTrades = [newTrade, ...prev.trades];
        }

        const updatedAccounts = prev.accounts.map((acc) => {
          if (acc.id !== payload.accountId) return acc;
          const nextTotalPnl = +(acc.totalPnl + pnlDelta).toFixed(2);
          const nextEquity = +(acc.initialBalance + nextTotalPnl).toFixed(2);
          const nextBalance = +(acc.balance + pnlDelta).toFixed(2);
          const nextPct = +((nextTotalPnl / acc.initialBalance) * 100).toFixed(2);
          const addedCount = wasExisting ? 0 : 1;
          return {
            ...acc,
            totalPnl: nextTotalPnl,
            equity: nextEquity,
            balance: nextBalance,
            pnlPct: nextPct,
            totalTradesRecorded: acc.totalTradesRecorded + addedCount,
            ruleFollowedTrades:
              acc.ruleFollowedTrades + (!wasExisting && payload.followedPlan ? 1 : 0),
          };
        });

        return {
          ...prev,
          trades: updatedTrades,
          accounts: updatedAccounts,
        };
      });
      showToast(payload.id ? `Updated #${payload.id}` : 'Trade saved to journal');
    },
    [showToast]
  );

  const deleteTrade = useCallback(
    (tradeId: string) => {
      setState((prev) => {
        const target = prev.trades.find((t) => t.id === tradeId);
        if (!target) return prev;
        const updatedTrades = prev.trades.filter((t) => t.id !== tradeId);
        const updatedAccounts = prev.accounts.map((acc) => {
          if (acc.id !== target.accountId) return acc;
          const nextTotalPnl = +(acc.totalPnl - target.pnl).toFixed(2);
          const nextEquity = +(acc.initialBalance + nextTotalPnl).toFixed(2);
          const nextBalance = +(acc.balance - target.pnl).toFixed(2);
          const nextPct = +((nextTotalPnl / acc.initialBalance) * 100).toFixed(2);
          return {
            ...acc,
            totalPnl: nextTotalPnl,
            equity: nextEquity,
            balance: nextBalance,
            pnlPct: nextPct,
            totalTradesRecorded: Math.max(0, acc.totalTradesRecorded - 1),
          };
        });
        return {
          ...prev,
          trades: updatedTrades,
          accounts: updatedAccounts,
        };
      });
      showToast(`Deleted #${tradeId}`);
    },
    [showToast]
  );

  const addStrategy = useCallback(
    (strategy: Omit<Strategy, 'id'>) => {
      const id = 'strat-' + Date.now();
      setState((prev) => ({
        ...prev,
        strategies: [{ ...strategy, id }, ...prev.strategies],
      }));
      showToast(`Strategy "${strategy.name}" created`);
    },
    [showToast]
  );

  const addPropChallenge = useCallback(
    (challenge: Omit<PropChallenge, 'id'>) => {
      const id = 'prop-' + Date.now();
      setState((prev) => ({
        ...prev,
        propChallenges: [{ ...challenge, id }, ...prev.propChallenges],
      }));
      showToast(`Added ${challenge.firm} challenge`);
    },
    [showToast]
  );

  const addBacktestProject = useCallback(
    (project: Omit<BacktestProject, 'id' | 'setups'>) => {
      const id = 'bt-' + Date.now();
      setState((prev) => ({
        ...prev,
        backtests: [{ ...project, id, setups: [] }, ...prev.backtests],
      }));
      showToast(`Created backtest "${project.name}"`);
    },
    [showToast]
  );

  const addBacktestSetup = useCallback(
    (projectId: string, setup: Omit<BacktestSetup, 'id'>) => {
      setState((prev) => ({
        ...prev,
        backtests: prev.backtests.map((proj) => {
          if (proj.id !== projectId) return proj;
          const nextSetups = [{ ...setup, id: 'bts-' + Date.now() }, ...proj.setups];
          const nextTotal = proj.totalSetups + 1;
          return {
            ...proj,
            totalSetups: nextTotal,
            setups: nextSetups,
          };
        }),
      }));
      showToast('Backtest setup logged');
    },
    [showToast]
  );

  const approveMt5Trades = useCallback(() => {
    setState((prev) => {
      if (!prev.mt5Pending.length) return prev;
      let maxNum = prev.trades.reduce((max, t) => {
        const match = t.id.match(/\d+/);
        return match ? Math.max(max, parseInt(match[0], 10)) : max;
      }, 1042);

      const newTrades: Trade[] = prev.mt5Pending.map((mt) => {
        maxNum += 1;
        return {
          id: `TR-${maxNum}`,
          accountId: mt.accountId,
          pair: mt.pair,
          side: mt.side,
          entry: mt.entry,
          exit: mt.exit,
          sl: mt.sl,
          tp: mt.tp,
          lot: mt.lot,
          riskPct: 0.5,
          riskAmt: 500,
          commission: -12,
          swap: 0,
          pips: mt.pips,
          pnl: mt.pnl,
          r: mt.r,
          strategy: 'Silver Bullet',
          confluences: ['MSS', 'FVG'],
          session: mt.session,
          date: mt.date,
          isoDate: mt.isoDate,
          status: 'Closed',
          outcome: mt.pnl > 0 ? 'win' : mt.pnl < 0 ? 'loss' : 'be',
          preTradeState: 'Calm & Focused',
          followedPlan: true,
          confidence: 8,
          notes: `Synced from MT5 Ticket #${mt.ticket}.`,
        };
      });

      const pnlSum = newTrades.reduce((acc, t) => acc + t.pnl, 0);
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id !== prev.activeAccountId) return acc;
        const nextTotalPnl = +(acc.totalPnl + pnlSum).toFixed(2);
        return {
          ...acc,
          totalPnl: nextTotalPnl,
          equity: +(acc.initialBalance + nextTotalPnl).toFixed(2),
          balance: +(acc.balance + pnlSum).toFixed(2),
          pnlPct: +((nextTotalPnl / acc.initialBalance) * 100).toFixed(2),
          totalTradesRecorded: acc.totalTradesRecorded + newTrades.length,
        };
      });

      return {
        ...prev,
        trades: [...newTrades, ...prev.trades],
        accounts: updatedAccounts,
        mt5Pending: [],
      };
    });
    showToast('MT5 tickets approved and saved to journal');
  }, [showToast]);

  const importCsvTrades = useCallback(
    (filename: string, rows: Omit<Trade, 'id'>[]) => {
      let imported = 0;
      let duplicates = 0;

      setState((prev) => {
        let maxNum = prev.trades.reduce((max, t) => {
          const match = t.id.match(/\d+/);
          return match ? Math.max(max, parseInt(match[0], 10)) : max;
        }, 1042);

        const toAdd: Trade[] = [];
        rows.forEach((row) => {
          const dup = prev.trades.some(
            (t) =>
              t.accountId === row.accountId &&
              t.pair === row.pair &&
              t.date === row.date &&
              Math.abs(t.pnl - row.pnl) < 0.01
          );
          if (dup) {
            duplicates += 1;
          } else {
            maxNum += 1;
            imported += 1;
            toAdd.push({ ...row, id: `TR-${maxNum}` });
          }
        });

        const record: ImportRecord = {
          id: 'imp-' + Date.now(),
          filename,
          importedCount: imported,
          duplicatesSkipped: duplicates,
          errors: 0,
          status: 'Success',
          timestamp: 'Just now',
        };

        return {
          ...prev,
          trades: [...toAdd, ...prev.trades],
          imports: [record, ...prev.imports],
        };
      });

      showToast(`Imported ${rows.length} rows from ${filename}`);
      return { imported: rows.length, duplicates };
    },
    [showToast]
  );

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
    showToast('Notifications cleared');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const toggleChecklistItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  }, []);

  const togglePostAudit = useCallback((key: keyof PersistedState['postTradeAudit']) => {
    setState((prev) => ({
      ...prev,
      postTradeAudit: {
        ...prev.postTradeAudit,
        [key]: !prev.postTradeAudit[key],
      },
    }));
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
      showToast('Settings updated');
    },
    [showToast]
  );

  const resetDemoWorkspace = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    showToast('Workspace reset to baseline state');
  }, [showToast]);

  const openTradeDetail = useCallback((tradeId: string) => {
    setSelectedTradeId(tradeId);
    setActiveView('trade-detail');
  }, []);

  const openStrategyDetail = useCallback((strategyId: string) => {
    setSelectedStrategyId(strategyId);
    setActiveView('strategy-detail');
  }, []);

  const openChallengeDetail = useCallback((challengeId: string) => {
    setSelectedChallengeId(challengeId);
    setActiveView('prop-detail');
  }, []);

  const openBacktestDetail = useCallback((projectId: string) => {
    setSelectedBacktestId(projectId);
    setActiveView('backtest-detail');
  }, []);

  const openNewTradeModal = useCallback(() => {
    setTradeModalState({ open: true, editingTrade: null });
  }, []);

  const openEditTradeModal = useCallback((trade: Trade) => {
    setTradeModalState({ open: true, editingTrade: trade });
  }, []);

  const closeTradeModal = useCallback(() => {
    setTradeModalState({ open: false, editingTrade: null });
  }, []);

  const activeAccount =
    state.accounts.find((a) => a.id === state.activeAccountId) || state.accounts[0];

  const accountTrades = state.trades.filter((t) => t.accountId === activeAccount.id);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        state,
        activeView,
        setActiveView,
        selectedTradeId,
        openTradeDetail,
        selectedStrategyId,
        openStrategyDetail,
        selectedChallengeId,
        openChallengeDetail,
        selectedBacktestId,
        openBacktestDetail,
        tradeModalState,
        openNewTradeModal,
        openEditTradeModal,
        closeTradeModal,
        activeAccount,
        accountTrades,
        unreadCount,
        toastMessage,
        showToast,
        toggleTheme,
        setActiveAccountId,
        addAccount,
        saveTrade,
        deleteTrade,
        addStrategy,
        addPropChallenge,
        addBacktestProject,
        addBacktestSetup,
        approveMt5Trades,
        importCsvTrades,
        clearNotifications,
        markNotificationRead,
        toggleChecklistItem,
        togglePostAudit,
        updateSettings,
        resetDemoWorkspace,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
