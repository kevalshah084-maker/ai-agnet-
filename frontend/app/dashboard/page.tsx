'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { useAuthGuard } from '@/lib/use-auth-guard';
import { api } from '@/lib/api';
import { Agent, Report, Task } from '@/lib/types';

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-border bg-panel p-5 dark:border-border-dark dark:bg-panel-dark">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  useAuthGuard();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listAgents(), api.listTasks(), api.listReports()])
      .then(([a, t, r]) => {
        setAgents(a);
        setTasks(t);
        setReports(r);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeAgents = agents.filter((a) => a.status === 'ACTIVE').length;

  return (
    <AppShell title="Company Overview">
      {loading ? (
        <p className="text-sm text-zinc-500">Loading...</p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Active AI Employees" value={activeAgents} />
            <StatCard label="Tasks" value={tasks.length} />
            <StatCard label="Reports" value={reports.length} />
          </div>

          <div>
            <h2 className="mb-3 text-sm font-medium text-zinc-500">Recent Tasks</h2>
            <div className="rounded-xl border border-border dark:border-border-dark">
              {tasks.length === 0 && (
                <p className="p-4 text-sm text-zinc-500">No tasks yet. Talk to CEO-001 in Chat.</p>
              )}
              {tasks.slice(0, 8).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between border-b border-border px-4 py-3 last:border-b-0 dark:border-border-dark"
                >
                  <div>
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-zinc-500">{new Date(task.createdAt).toLocaleString()}</p>
                  </div>
                  <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs dark:bg-white/10">
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-medium text-zinc-500">Recent Reports</h2>
            <div className="rounded-xl border border-border dark:border-border-dark">
              {reports.length === 0 && (
                <p className="p-4 text-sm text-zinc-500">No reports yet.</p>
              )}
              {reports.slice(0, 5).map((report) => (
                <div key={report.id} className="border-b border-border px-4 py-3 last:border-b-0 dark:border-border-dark">
                  <p className="text-sm font-medium">{report.title}</p>
                  <p className="text-xs text-zinc-500">{report.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
