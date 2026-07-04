import { Module } from '@nestjs/common';
import { AgentCoreEngine } from './agent-core.engine';
import { LlmModule } from './llm/llm.module';
import { AgentsModule } from '../agents/agents.module';
import { MemoryModule } from '../memory/memory.module';

@Module({
  imports: [LlmModule, AgentsModule, MemoryModule],
  providers: [AgentCoreEngine],
  exports: [AgentCoreEngine],
})
export class AgentCoreModule {}
