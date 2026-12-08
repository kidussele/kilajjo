import React, { useState } from 'react';
import { Shield, RotateCcw, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';
import { Reveal } from '../components/ScrollReveal';
import { BuilderLogo } from '../components/BuilderLogo';

export const SettingsView: React.FC = () => {
  const { state, toggleTheme, updateSettings, resetDemoWorkspace } = useApp();

  const [name, setName] = useState(state.settings.name);
  const [email, setEmail] = useState(state.settings.email);
  const [timezone, setTimezone] = useState(state.settings.timezone);
  const [defaultRisk, setDefaultRisk] = useState(String(state.settings.defaultRiskPct));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      name: name.trim() || state.settings.name,
      email: email.trim() || state.settings.email,
      timezone,
      defaultRiskPct: parseFloat(defaultRisk) || 0.5,
    });
  };

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <Reveal duration={0.85} distance={20}>
      <div>
        <h1 className="font-display font-semibold text-xl">Profile &amp; Settings</h1>
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Desk preferences, risk defaults, and workspace appearance
        </p>
      </div>
      </Reveal>

      {/* Profile Header */}
      <Reveal delay={0.08} duration={0.95} distance={24}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={state.settings.name} size="lg" />
          <div>
            <h2 className="font-display font-bold text-lg">{state.settings.name}</h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {state.settings.email} · {state.settings.tier}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold"
        >
          {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{state.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>
      </section>
      </Reveal>

      {/* Trader Preferences Form */}
      <Reveal delay={0.14} duration={1.0} distance={26}>
      <form
        onSubmit={handleSave}
        className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
      >
        <h3 className="font-display font-semibold text-base">Workspace Preferences</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Trader Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Email Address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Session Timezone
            </span>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-sm"
            >
              <option value="UTC-5 (New York)">UTC-5 (New York)</option>
              <option value="UTC+0 (London)">UTC+0 (London)</option>
              <option value="UTC+1 (Frankfurt)">UTC+1 (Frankfurt)</option>
              <option value="UTC+9 (Tokyo)">UTC+9 (Tokyo)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Default Risk / Trade (%)
            </span>
            <input
              type="number"
              step="0.05"
              value={defaultRisk}
              onChange={(e) => setDefaultRisk(e.target.value)}
              className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-sm"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Shield className="w-4 h-4 text-emerald-accent" />
            <span>
              2FA: {state.settings.twoFactorEnabled ? 'Enabled' : 'Disabled'} ·{' '}
              {state.settings.cloudBackupSchedule}
            </span>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-accent text-on-emerald-accent text-xs font-semibold hover:opacity-90"
          >
            Save Changes
          </button>
        </div>
      </form>
      </Reveal>

      {/* Workspace Reset */}
      <Reveal delay={0.2} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-semibold text-sm">Reset Workspace Ledger</h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Restore initial FTMO, IC Markets, and Pepperstone trades and settings
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoWorkspace}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-loss-soft text-on-loss-soft text-xs font-semibold hover:opacity-90 shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Data</span>
        </button>
      </section>
      </Reveal>

      {/* Platform Builder Credit */}
      <Reveal delay={0.24} duration={1.0} distance={26}>
      <section className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
          KILAJO v1.0 · 2026
        </span>
        <BuilderLogo size="md" />
      </section>
      </Reveal>
    </div>
  );
};
