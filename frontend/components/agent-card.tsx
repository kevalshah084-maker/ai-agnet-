import { Agent } from '@/lib/types';

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  PAUSED: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  ARCHIVED: 'bg-zinc-500/10 text-zinc-500',
};

export function AgentCard({ agent }: { agent: Agent }) {
  return (
    <div className="rounded-xl border border-border bg-panel p-4 transition-shadow hover:shadow-sm dark:border-border-dark dark:bg-panel-dark">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-mono text-sm font-semibold">{agent.name}</h3>
          <p className="mt-0.5 text-sm text-zinc-500">{agent.role}</p>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[agent.status] ?? STATUS_STYLES.ARCHIVED}`}
        >
          {agent.status}
        </span>
      </div>
      <p className="mt-3 text-xs uppercase tracking-wide text-zinc-400">{agent.department}</p>
    </div>
  );
}
