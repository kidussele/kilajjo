export type ViewId =
  | 'home'
  | 'overview'
  | 'journal'
  | 'trade-detail'
  | 'analytics'
  | 'risk'
  | 'calculator'
  | 'prop-firms'
  | 'prop-detail'
  | 'strategies'
  | 'strategy-detail'
  | 'psychology'
  | 'checklist'
  | 'calendar'
  | 'backtesting'
  | 'backtest-detail'
  | 'accounts'
  | 'mt5-sync'
  | 'csv-import'
  | 'reports'
  | 'notifications'
  | 'settings';

export type AccountType = 'PROP FIRM' | 'LIVE' | 'DEMO';

export interface TradingAccount {
  id: string;
  name: string;
  shortName: string;
  type: AccountType;
  currency: 'USD' | 'EUR' | 'GBP';
  symbol: string;
  brokerMeta: string;
  initialBalance: number;
  balance: number;
  equity: number;
  totalPnl: number;
  pnlPct: number;
  syncStatus: string;
  dailyLossLimit: number;
  dailyLossUsed: number;
  maxDrawdownLimit: number;
  maxDrawdownUsed: number;
  maxRiskPerTradePct: number;
  dailyProfitTargetPct: number;
  maxOpenPositions: number;
  maxTradesPerDay: number;
  tradesToday: number;
  disciplineScore: number;
  ruleFollowedTrades: number;
  totalTradesRecorded: number;
  winStreak: number;
}

export type TradeSide = 'BUY' | 'SELL';
export type TradeStatus = 'Closed' | 'Open' | 'Breakeven' | 'Draft';
export type TradeOutcome = 'win' | 'loss' | 'be';

export interface Trade {
  id: string;
  accountId: string;
  pair: string;
  side: TradeSide;
  entry: number;
  exit: number;
  sl: number;
  tp: number;
  lot: number;
  riskPct: number;
  riskAmt: number;
  commission: number;
  swap: number;
  pips: number;
  pnl: number;
  r: number;
  strategy: string;
  confluences: string[];
  session: 'NY AM' | 'LDN' | 'NY PM' | 'Asian';
  date: string; // Display e.g. 'Dec 01, 15:10'
  isoDate: string; // '2026-12-01'
  status: TradeStatus;
  outcome: TradeOutcome;
  preTradeState: 'Calm & Focused' | 'FOMO' | 'Hesitant' | 'Impatient';
  followedPlan: boolean;
  mistakeTag?: string;
  confidence: number;
  notes: string;
  hasScreenshots?: boolean;
}

export interface Strategy {
  id: string;
  name: string;
  summary: string;
  sessions: string;
  confluences: string[];
  requiredRules: string;
  status: 'ACTIVE' | 'TESTING' | 'PAUSED';
  bestPair: string;
  bestPairWr: number;
  bestSession: string;
  tradesCount: number;
  winRate: number;
  avgR: number;
  profitFactor: number;
  netPnl: number;
}

export interface PropChallenge {
  id: string;
  firm: string;
  accountSize: number;
  phase: 'PHASE 1' | 'PHASE 2' | 'FUNDED';
  equity: number;
  profitTarget: number;
  currentProfit: number;
  minDays: number;
  completedDays: number;
  dailyLossLimit: number;
  dailyLossUsed: number;
  maxLossLimit: number;
  maxLossUsed: number;
  purchaseFee: number;
  payoutReady?: number;
}

export interface BacktestSetup {
  id: string;
  date: string;
  pair: string;
  side: TradeSide;
  entry: number;
  exit: number;
  confluence: string;
  r: number;
  outcome: TradeOutcome;
}

export interface BacktestProject {
  id: string;
  name: string;
  timeframe: string;
  dateRange: string;
  totalSetups: number;
  simWinRate: number;
  simExpectancyR: number;
  simAvgR: number;
  liveWinRate: number;
  liveAvgR: number;
  setups: BacktestSetup[];
}

export interface Mt5PendingTrade {
  ticket: string;
  accountId: string;
  pair: string;
  side: TradeSide;
  lot: number;
  entry: number;
  exit: number;
  sl: number;
  tp: number;
  pips: number;
  pnl: number;
  r: number;
  date: string;
  isoDate: string;
  session: 'NY AM' | 'LDN' | 'NY PM' | 'Asian';
}

export interface ImportRecord {
  id: string;
  filename: string;
  importedCount: number;
  duplicatesSkipped: number;
  errors: number;
  status: 'Success' | 'Partial';
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  category: 'milestone' | 'warning' | 'schedule';
  read: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface UserSettings {
  name: string;
  email: string;
  tier: string;
  baseCurrency: string;
  timezone: string;
  defaultRiskPct: number;
  twoFactorEnabled: boolean;
  cloudBackupSchedule: string;
}
