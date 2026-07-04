import { Injectable } from '@nestjs/common';
import { Agent } from '@prisma/client';
import { AgentCoreEngine } from '../agent-core/agent-core.engine';
import { AgentsService } from '../agents/agents.service';
import { PrismaService } from '../common/prisma/prisma.service';

const FACTORY_AGENT_NAME = 'FAC-001';

/**
 * Departments FAC-001 currently knows how to staff for. This list grows over
 * time; it does not need to cover all 20 eventual AI employees on day one.
 */
const DEPARTMENT_KEYWORDS: Record<string, string> = {
  finance: 'Finance',
  accounting: 'Finance',
  sales: 'Sales',
  marketing: 'Marketing',
  support: 'Customer Support',
  customer: 'Customer Support',
  legal: 'Legal',
  hr: 'Human Resources',
  people: 'Human Resources',
  engineering: 'Engineering',
  product: 'Product',
  ops: 'Operations',
  operations: 'Operations',
};

function deriveRoleName(description: string): string {
  const match = description.match(/create\s+(?:an?\s+)?(.+?)\s*(?:ai)?$/i);
  const raw = (match?.[1] ?? description).trim();
  return raw.replace(/\s+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function deriveDepartment(roleName: string): string {
  const lower = roleName.toLowerCase();
  for (const [keyword, department] of Object.entries(DEPARTMENT_KEYWORDS)) {
    if (lower.includes(keyword)) return department;
  }
  return 'General';
}

function deriveCode(department: string): string {
  const letters = department.replace(/[^A-Za-z]/g, '').toUpperCase();
  return letters.slice(0, 3) || 'GEN';
}

function buildSystemPrompt(roleName: string, department: string): string {
  return (
    `You are the ${roleName} AI, part of the ${department} department. ` +
    `You receive tasks delegated by CEO-001, use your department expertise to complete them, ` +
    `and report results back through the shared Agent Core Engine. Ask MEM-001 (via memory) ` +
    `for relevant company context before acting when useful.`
  );
}

/**
 * FAC-001 - Agent Factory.
 *
 * MVP implementation: naming/department/system-prompt generation is rule-based
 * (see helpers above) rather than LLM-generated, since no real LLM key is wired
 * up yet. FAC-001 still runs through the Agent Core Engine so the reasoning
 * step exists and the trace is logged as a task - swapping the deterministic
 * helpers below for an LLM-drafted profile later is a localized change.
 */
@Injectable()
export class FactoryService {
  constructor(
    private readonly agentCore: AgentCoreEngine,
    private readonly agentsService: AgentsService,
    private readonly prisma: PrismaService,
  ) {}

  async createEmployee(organizationId: string, description: string): Promise<Agent> {
    const factory = await this.agentsService.findByName(organizationId, FACTORY_AGENT_NAME);

    // Log FAC-001's reasoning trace through the shared engine.
    await this.agentCore.runById(organizationId, factory.id, {
      title: 'Design new AI employee',
      description,
    });

    const roleName = deriveRoleName(description);
    const department = deriveDepartment(roleName);
    const code = deriveCode(department);

    const existingCount = await this.prisma.agent.count({
      where: { organizationId, name: { startsWith: `${code}-` } },
    });
    const name = `${code}-${String(existingCount + 1).padStart(3, '0')}`;

    return this.agentsService.create(organizationId, {
      name,
      department,
      role: `${roleName} AI`,
      systemPrompt: buildSystemPrompt(roleName, department),
      tools: [],
      memoryAccess: true,
    });
  }
}
