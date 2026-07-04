/**
 * Frontend-local mirror of `packages/shared-types`. Kept as plain types (no
 * build-time package linking yet) to keep the MVP setup simple.
 */

export type AgentStatus = 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

export interface Agent {
  id: string;
  name: string;
  department: string;
  role: string;
  status: AgentStatus;
  systemPrompt: string;
  tools: string[];
  memoryAccess: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  result: string | null;
  agentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  title: string;
  summary: string;
  agentId: string | null;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  type: string;
  content: string;
  agentId: string | null;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: { id: string; email: string; name: string; organizationId: string };
}
