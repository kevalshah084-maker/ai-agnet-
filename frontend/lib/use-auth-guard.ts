'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from './api';

/** Redirects to /login if no token is present. Use at the top of protected pages. */
export function useAuthGuard() {
  const router = useRouter();

  useEffect(() => {
    if (!getToken()) router.replace('/login');
  }, [router]);
}
