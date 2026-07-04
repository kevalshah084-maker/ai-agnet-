import {
  Agent,
  AuthResponse,
  ChatMessage,
  MemoryItem,
  Report,
  Task,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const TOKEN_KEY = 'ks_jarvis_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(typeof body.message === 'string' ? body.message : 'Request failed');
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  register: (data: { email: string; password: string; name: string; organizationName: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  me: () => request<{ userId: string; email: string; organizationId: string }>('/auth/me'),

  listAgents: () => request<Agent[]>('/agents'),

  createEmployee: (description: string) =>
    request<Agent>('/factory/employees', { method: 'POST', body: JSON.stringify({ description }) }),

  listTasks: () => request<Task[]>('/tasks'),

  listReports: () => request<Report[]>('/reports'),

  listMemory: () => request<MemoryItem[]>('/memory'),

  searchMemory: (q: string) => request<MemoryItem[]>(`/memory/search?q=${encodeURIComponent(q)}`),

  chatHistory: () => request<ChatMessage[]>('/chat/history'),

  sendChatMessage: (message: string) =>
    request<{ reply: string; taskId: string }>('/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
};
