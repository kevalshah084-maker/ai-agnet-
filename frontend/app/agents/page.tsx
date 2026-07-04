'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { AgentCard } from '@/components/agent-card';
import { useAuthGuard } from '@/lib/use-auth-guard';
import { api } from '@/lib/api';
import { Agent } from '@/lib/types';

export default function AgentsPage() {
  useAuthGuard();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function loadAgents() {
    api.listAgents().then(setAgents).catch(() => {});
  }

  useEffect(loadAgents, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    setCreating(true);
    setError(null);
    try {
      await api.createEmployee(description);
      setDescription('');
      loadAgents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create employee');
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell title="AI Employees">
      <form onSubmit={handleCreate} className="mb-6 flex gap-2">
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='Ask FAC-001 to hire someone, e.g. "Create Finance AI"'
          className="flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
        />
        <button
          type="submit"
          disabled={creating}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
        >
          {creating ? 'Hiring...' : 'Hire'}
        </button>
      </form>
      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} />
        ))}
      </div>
    </AppShell>
  );
}
