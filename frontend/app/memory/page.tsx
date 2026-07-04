'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { useAuthGuard } from '@/lib/use-auth-guard';
import { api } from '@/lib/api';
import { MemoryItem } from '@/lib/types';

export default function MemoryPage() {
  useAuthGuard();
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listMemory().then(setMemories).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      setMemories(query.trim() ? await api.searchMemory(query) : await api.listMemory());
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Company Memory">
      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search memory..."
          className="flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
        />
        <button
          type="submit"
          className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-panel dark:border-border-dark dark:hover:bg-panel-dark"
        >
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading...</p>
      ) : (
        <div className="flex flex-col gap-2">
          {memories.length === 0 && <p className="text-sm text-zinc-500">No memories found.</p>}
          {memories.map((memory) => (
            <div
              key={memory.id}
              className="rounded-xl border border-border bg-panel p-4 dark:border-border-dark dark:bg-panel-dark"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-accent">
                  {memory.type}
                </span>
                <span className="text-xs text-zinc-500">
                  {new Date(memory.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm">{memory.content}</p>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
