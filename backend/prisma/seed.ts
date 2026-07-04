import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { CORE_AGENT_DEFINITIONS } from '../src/agents/agents.service';

const prisma = new PrismaClient();

/**
 * Seeds a demo organization with a founder user and the three core agents
 * (CEO-001, MEM-001, FAC-001) so the dashboard has data on first run.
 * Run with: npm run prisma:seed
 */
async function main() {
  const email = 'founder@ks-jarvis.dev';

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    console.log('Demo data already exists, skipping seed.');
    return;
  }

  const organization = await prisma.organization.create({
    data: { name: 'KS-JARVIS Demo Co.' },
  });

  const passwordHash = await bcrypt.hash('password123', 10);
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: 'Keval Shah',
      organizationId: organization.id,
    },
  });

  for (const def of CORE_AGENT_DEFINITIONS) {
    const agent = await prisma.agent.create({
      data: {
        organizationId: organization.id,
        name: def.name,
        department: def.department,
        role: def.role,
        systemPrompt: def.systemPrompt,
        tools: def.tools,
      },
    });
    await prisma.agentPrompt.create({
      data: { agentId: agent.id, content: def.systemPrompt, version: 1 },
    });
  }

  console.log(`Seeded organization "${organization.name}" with login ${email} / password123`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
