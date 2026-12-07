import React from 'react';
import { Bell, Award, AlertTriangle, Clock, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from '../components/ScrollReveal';

export const NotificationsView: React.FC = () => {
  const { state, markNotificationRead, clearNotifications } = useApp();

  const iconFor = (cat: string) => {
    if (cat === 'milestone') return <Award className="w-5 h-5 text-emerald-accent shrink-0" />;
    if (cat === 'warning') return <AlertTriangle className="w-5 h-5 text-warning shrink-0" />;
    return <Clock className="w-5 h-5 text-blue-accent shrink-0" />;
  };

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <Reveal duration={0.85} distance={20}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-semibold text-xl">Notifications</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Evaluation milestones, journal reminders, and killzone alerts
          </p>
        </div>

        {state.notifications.length > 0 && (
          <button
            type="button"
            onClick={clearNotifications}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>
      </Reveal>

      <Reveal delay={0.12} duration={1.0} distance={26}>
      {state.notifications.length === 0 ? (
        <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center flex flex-col items-center gap-2">
          <Bell className="w-8 h-8 text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-50" />
          <p className="font-display font-semibold text-base">Inbox Clear</p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No active alerts or pending journal tasks.
          </p>
        </div>
      ) : (
        <div className="rounded-xl bg-light-surface-container-low/88 dark:bg-dark-surface-container/84 border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {state.notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markNotificationRead(n.id)}
              className={`w-full p-4 flex items-start gap-3.5 text-left transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high ${
                n.read ? 'opacity-70' : ''
              }`}
            >
              {iconFor(n.category)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm">{n.title}</span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                    {n.time}
                  </span>
                </div>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 leading-relaxed">
                  {n.message}
                </p>
              </div>
              {!n.read && <span className="w-2 h-2 rounded-full bg-emerald-accent mt-1.5 shrink-0" />}
            </button>
          ))}
        </div>
      )}
      </Reveal>
    </div>
  );
};
