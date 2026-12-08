/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Background3D } from './components/Background3D';
import { Layout } from './components/Layout';
import { TradeFormModal } from './components/TradeFormModal';
import { SLOW_EASE } from './components/ScrollReveal';
import { HomeView } from './views/HomeView';
import { OverviewView } from './views/OverviewView';
import { JournalView } from './views/JournalView';
import { TradeDetailView } from './views/TradeDetailView';
import { AnalyticsView } from './views/AnalyticsView';
import { RiskView } from './views/RiskView';
import { CalculatorView } from './views/CalculatorView';
import { PropFirmsView } from './views/PropFirmsView';
import { StrategiesView } from './views/StrategiesView';
import { PsychologyView } from './views/PsychologyView';
import { CalendarView } from './views/CalendarView';
import { BacktestingView } from './views/BacktestingView';
import { AccountsView } from './views/AccountsView';
import { Mt5SyncView } from './views/Mt5SyncView';
import { CsvImportView } from './views/CsvImportView';
import { ReportsView } from './views/ReportsView';
import { NotificationsView } from './views/NotificationsView';
import { SettingsView } from './views/SettingsView';

const AppShell: React.FC = () => {
  const { activeView } = useApp();

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  if (activeView === 'home') {
    return (
      <motion.div
        key="home"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.75, ease: SLOW_EASE }}
      >
        <HomeView />
      </motion.div>
    );
  }

  let viewNode: React.ReactNode;
  switch (activeView) {
    case 'overview':
      viewNode = <OverviewView />;
      break;
    case 'journal':
      viewNode = <JournalView />;
      break;
    case 'trade-detail':
      viewNode = <TradeDetailView />;
      break;
    case 'analytics':
      viewNode = <AnalyticsView />;
      break;
    case 'risk':
      viewNode = <RiskView />;
      break;
    case 'calculator':
      viewNode = <CalculatorView />;
      break;
    case 'prop-firms':
      viewNode = <PropFirmsView />;
      break;
    case 'prop-detail':
      viewNode = <PropFirmsView detailMode />;
      break;
    case 'strategies':
      viewNode = <StrategiesView />;
      break;
    case 'strategy-detail':
      viewNode = <StrategiesView detailMode />;
      break;
    case 'psychology':
      viewNode = <PsychologyView />;
      break;
    case 'checklist':
      viewNode = <PsychologyView checklistMode />;
      break;
    case 'calendar':
      viewNode = <CalendarView />;
      break;
    case 'backtesting':
      viewNode = <BacktestingView />;
      break;
    case 'backtest-detail':
      viewNode = <BacktestingView detailMode />;
      break;
    case 'accounts':
      viewNode = <AccountsView />;
      break;
    case 'mt5-sync':
      viewNode = <Mt5SyncView />;
      break;
    case 'csv-import':
      viewNode = <CsvImportView />;
      break;
    case 'reports':
      viewNode = <ReportsView />;
      break;
    case 'notifications':
      viewNode = <NotificationsView />;
      break;
    case 'settings':
      viewNode = <SettingsView />;
      break;
    default:
      viewNode = <OverviewView />;
  }

  return (
    <Layout>
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: SLOW_EASE }}
      >
        {viewNode}
      </motion.div>
    </Layout>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <Background3D />
        <AppShell />
        <TradeFormModal />
      </AppProvider>
    </MotionConfig>
  );
}
