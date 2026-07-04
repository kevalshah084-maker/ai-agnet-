import { Module } from '@nestjs/common';
import { CeoService } from './ceo.service';
import { CeoController } from './ceo.controller';
import { AgentCoreModule } from '../agent-core/agent-core.module';
import { MemoryModule } from '../memory/memory.module';
import { ReportsModule } from '../reports/reports.module';
import { AgentsModule } from '../agents/agents.module';

@Module({
  imports: [AgentCoreModule, MemoryModule, ReportsModule, AgentsModule],
  controllers: [CeoController],
  providers: [CeoService],
  exports: [CeoService],
})
export class CeoModule {}
