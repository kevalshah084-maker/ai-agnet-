import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { AgentStatus, Agent } from '@prisma/client';

/**
 * Definitions for the core agents every organization starts with.
 * FAC-001 uses these as templates and appends new ones as employees are created.
 */
export const CORE_AGENT_DEFINITIONS = [
  {
    name: 'CEO-001',
    department: 'Executive',
    role: 'Chief Executive Officer AI',
    systemPrompt:
      'You are CEO-001, the Chief Executive Officer AI of this company. ' +
      'You receive requests from the founder, understand intent, break work into tasks, ' +
      'delegate tasks to the right AI employees, and report back on progress in clear, ' +
      'concise, founder-friendly language.',
    tools: ['create_task', 'delegate_task', 'generate_report'],
  },
  {
    name: 'MEM-001',
    department: 'Operations',
    role: 'Memory & Knowledge AI',
    systemPrompt:
      'You are MEM-001, the memory system of this company. You store and retrieve ' +
      'company information, goals, decisions, agent history, and task results so other ' +
      'agents can make informed decisions.',
    tools: ['save_memory', 'get_memory', 'search_memory'],
  },
  {
    name: 'FAC-001',
    department: 'Operations',
    role: 'Agent Factory AI',
    systemPrompt:
      'You are FAC-001, the Agent Factory of this company. Given a description of a new ' +
      'role (e.g. "Create Finance AI"), you design a new AI employee: its name, department, ' +
      'role, and system prompt, then register it.',
    tools: ['create_agent'],
  },
];

@Injectable()
export class AgentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string): Promise<Agent[]> {
    return this.prisma.agent.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(organizationId: string, id: string): Promise<Agent> {
    const agent = await this.prisma.agent.findFirst({
      where: { id, organizationId },
    });
    if (!agent) throw new NotFoundException(`Agent ${id} not found`);
    return agent;
  }

  async findByName(organizationId: string, name: string): Promise<Agent> {
    const agent = await this.prisma.agent.findFirst({
      where: { organizationId, name },
    });
    if (!agent) throw new NotFoundException(`Agent ${name} not found`);
    return agent;
  }

  async create(organizationId: string, dto: CreateAgentDto): Promise<Agent> {
    const agent = await this.prisma.agent.create({
      data: {
        organizationId,
        name: dto.name,
        department: dto.department,
        role: dto.role,
        systemPrompt: dto.systemPrompt,
        tools: dto.tools ?? [],
        memoryAccess: dto.memoryAccess ?? true,
      },
    });

    await this.prisma.agentPrompt.create({
      data: { agentId: agent.id, content: dto.systemPrompt, version: 1 },
    });

    return agent;
  }

  async updateStatus(
    organizationId: string,
    id: string,
    status: AgentStatus,
  ): Promise<Agent> {
    await this.findOne(organizationId, id);
    return this.prisma.agent.update({ where: { id }, data: { status } });
  }

  /** Creates CEO-001, MEM-001 and FAC-001 for a brand new organization. */
  async seedCoreAgents(organizationId: string): Promise<Agent[]> {
    const created: Agent[] = [];
    for (const def of CORE_AGENT_DEFINITIONS) {
      const existing = await this.prisma.agent.findFirst({
        where: { organizationId, name: def.name },
      });
      if (existing) {
        created.push(existing);
        continue;
      }
      created.push(await this.create(organizationId, def));
    }
    return created;
  }
}
