import { Inject, Injectable, Logger } from '@nestjs/common';
import { Agent, MemoryType, TaskStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { AgentsService } from '../agents/agents.service';
import { MemoryService } from '../memory/memory.service';
import { LLM_ADAPTER, LlmAdapter } from './llm/llm-adapter.interface';

export interface AgentTaskInput {
  title: string;
  description: string;
  /** Existing task id to update instead of creating a new one. */
  taskId?: string;
}

export interface AgentTaskResult {
  taskId: string;
  agent: Agent;
  output: string;
}

/**
 * The single reasoning engine shared by every AI employee (CEO-001, MEM-001,
 * FAC-001, and any agent created later by FAC-001). Agents are pure
 * configuration (name, department, role, system prompt, tools, memory access)
 * stored in Postgres - this engine is the only code that actually "runs" one.
 *
 * Flow: load agent config -> load relevant memory -> execute reasoning (LLM) ->
 * persist the task result -> write the outcome back to memory.
 */
@Injectable()
export class AgentCoreEngine {
  private readonly logger = new Logger('AgentCoreEngine');

  constructor(
    private readonly prisma: PrismaService,
    private readonly agentsService: AgentsService,
    private readonly memoryService: MemoryService,
    @Inject(LLM_ADAPTER) private readonly llmAdapter: LlmAdapter,
  ) {}

  async runByName(
    organizationId: string,
    agentName: string,
    input: AgentTaskInput,
  ): Promise<AgentTaskResult> {
    const agent = await this.agentsService.findByName(organizationId, agentName);
    return this.run(organizationId, agent, input);
  }

  async runById(
    organizationId: string,
    agentId: string,
    input: AgentTaskInput,
  ): Promise<AgentTaskResult> {
    const agent = await this.agentsService.findOne(organizationId, agentId);
    return this.run(organizationId, agent, input);
  }

  private async run(
    organizationId: string,
    agent: Agent,
    input: AgentTaskInput,
  ): Promise<AgentTaskResult> {
    this.logger.log(`Running agent ${agent.name} on task "${input.title}"`);

    const task = input.taskId
      ? await this.prisma.task.update({
          where: { id: input.taskId },
          data: { status: TaskStatus.IN_PROGRESS, agentId: agent.id },
        })
      : await this.prisma.task.create({
          data: {
            organizationId,
            agentId: agent.id,
            title: input.title,
            description: input.description,
            status: TaskStatus.IN_PROGRESS,
          },
        });

    const memoryContext = agent.memoryAccess
      ? await this.memoryService.searchMemory(organizationId, input.description)
      : [];

    try {
      const output = await this.llmAdapter.complete({
        systemPrompt: agent.systemPrompt,
        messages: [
          ...(memoryContext.length
            ? [
                {
                  role: 'system' as const,
                  content: `Relevant memory:\n${memoryContext
                    .map((m) => `- ${m.content}`)
                    .join('\n')}`,
                },
              ]
            : []),
          { role: 'user' as const, content: `${input.title}\n\n${input.description}` },
        ],
      });

      await this.prisma.task.update({
        where: { id: task.id },
        data: { status: TaskStatus.COMPLETED, result: output },
      });

      if (agent.memoryAccess) {
        await this.memoryService.saveMemory(organizationId, {
          agentId: agent.id,
          type: MemoryType.TASK_RESULT,
          content: `[${agent.name}] ${input.title} -> ${output}`,
        });
      }

      return { taskId: task.id, agent, output };
    } catch (error) {
      await this.prisma.task.update({
        where: { id: task.id },
        data: { status: TaskStatus.FAILED, result: (error as Error).message },
      });
      throw error;
    }
  }
}
