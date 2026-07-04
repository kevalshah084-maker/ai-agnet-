/**
 * Shared types between the KS-JARVIS backend (NestJS/Prisma) and frontend (Next.js).
 * These mirror the Prisma schema shape but are kept hand-written so the frontend
 * does not need to depend on `@prisma/client` directly.
 */

export enum AgentStatus {
  ACTIVE = "ACTIVE",
  PAUSED = "PAUSED",
  ARCHIVED = "ARCHIVED",
}

export enum TaskStatus {
  PENDING = "PENDING",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum MemoryType {
  COMPANY_INFO = "COMPANY_INFO",
  GOAL = "GOAL",
  DECISION = "DECISION",
  AGENT_HISTORY = "AGENT_HISTORY",
  TASK_RESULT = "TASK_RESULT",
  GENERAL = "GENERAL",
}

export interface Organization {
  id: string;
  name: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  organizationId: string;
  createdAt: string;
}

export interface Agent {
  id: string;
  name: string;
  department: string;
  role: string;
  status: AgentStatus;
  systemPrompt: string;
  tools: string[];
  memoryAccess: boolean;
  organizationId: string;
  createdAt: string;
}

export interface AgentPrompt {
  id: string;
  agentId: string;
  content: string;
  version: number;
  createdAt: string;
}

export interface Memory {
  id: string;
  organizationId: string;
  agentId: string | null;
  type: MemoryType;
  content: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface Task {
  id: string;
  organizationId: string;
  agentId: string | null;
  createdById: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  result: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  organizationId: string;
  agentId: string | null;
  title: string;
  summary: string;
  createdAt: string;
}

export interface Decision {
  id: string;
  organizationId: string;
  agentId: string | null;
  title: string;
  reasoning: string;
  outcome: string;
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
