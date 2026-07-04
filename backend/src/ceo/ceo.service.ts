import { Injectable } from '@nestjs/common';
import { MemoryType } from '@prisma/client';
import { AgentCoreEngine } from '../agent-core/agent-core.engine';
import { MemoryService } from '../memory/memory.service';
import { ReportsService } from '../reports/reports.service';
import { AgentsService } from '../agents/agents.service';

const CEO_AGENT_NAME = 'CEO-001';

/**
 * CEO-001's responsibilities: receive founder requests, understand intent,
 * turn them into tasks, run them through the shared Agent Core Engine, and
 * summarize the outcome back as a report. CEO-001 never reasons outside of
 * the Agent Core - it is just another agent configuration executed by it.
 */
@Injectable()
export class CeoService {
  constructor(
    private readonly agentCore: AgentCoreEngine,
    private readonly memoryService: MemoryService,
    private readonly reportsService: ReportsService,
    private readonly agentsService: AgentsService,
  ) {}

  async handleFounderRequest(organizationId: string, message: string) {
    const ceo = await this.agentsService.findByName(organizationId, CEO_AGENT_NAME);

    await this.memoryService.saveMemory(organizationId, {
      agentId: ceo.id,
      type: MemoryType.AGENT_HISTORY,
      content: `Founder: ${message}`,
      metadata: { kind: 'chat', role: 'user' },
    });

    const { taskId, output } = await this.agentCore.runById(organizationId, ceo.id, {
      title: 'Founder request',
      description: message,
    });

    await this.memoryService.saveMemory(organizationId, {
      agentId: ceo.id,
      type: MemoryType.AGENT_HISTORY,
      content: `CEO-001: ${output}`,
      metadata: { kind: 'chat', role: 'assistant' },
    });

    return { reply: output, taskId };
  }

  async getChatHistory(organizationId: string) {
    const ceo = await this.agentsService.findByName(organizationId, CEO_AGENT_NAME);
    const memories = await this.memoryService.listMemory(organizationId, MemoryType.AGENT_HISTORY);
    return memories
      .filter((m) => m.agentId === ceo.id)
      .reverse()
      .map((m) => ({
        role: (m.metadata as { role?: string } | null)?.role ?? 'assistant',
        content: m.content.replace(/^(Founder|CEO-001):\s*/, ''),
        createdAt: m.createdAt,
      }));
  }

  async generateReport(organizationId: string, title: string, summary: string) {
    const ceo = await this.agentsService.findByName(organizationId, CEO_AGENT_NAME);
    return this.reportsService.create(organizationId, title, summary, ceo.id);
  }
}
