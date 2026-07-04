'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setToken } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ email, password, name, organizationName });
      setToken(response.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 dark:bg-surface-dark">
      <div className="w-full max-w-sm rounded-xl border border-border bg-panel p-8 dark:border-border-dark dark:bg-panel-dark">
        <h1 className="text-xl font-semibold">KS-JARVIS</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {mode === 'login' ? 'Sign in to your workforce' : 'Set up your company'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          {mode === 'register' && (
            <>
              <input
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
              />
              <input
                required
                placeholder="Company name"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
              />
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-border-dark"
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create company'}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="mt-4 text-sm text-zinc-500 hover:text-accent"
        >
          {mode === 'login' ? "Don't have a company yet? Create one" : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
