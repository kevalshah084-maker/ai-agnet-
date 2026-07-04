'use client';

import { useRouter } from 'next/navigation';
import { clearToken } from '@/lib/api';
import { ThemeToggle } from './theme-toggle';

export function Topbar({ title }: { title: string }) {
  const router = useRouter();

  return (
    <header className="flex h-14 items-center justify-between border-b border-border px-6 dark:border-border-dark">
      <h1 className="text-base font-medium">{title}</h1>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <button
          onClick={() => {
            clearToken();
            router.push('/login');
          }}
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
