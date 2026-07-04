import { Module } from '@nestjs/common';
import { FactoryService } from './factory.service';
import { FactoryController } from './factory.controller';
import { AgentCoreModule } from '../agent-core/agent-core.module';
import { AgentsModule } from '../agents/agents.module';

@Module({
  imports: [AgentCoreModule, AgentsModule],
  controllers: [FactoryController],
  providers: [FactoryService],
  exports: [FactoryService],
})
export class FactoryModule {}
