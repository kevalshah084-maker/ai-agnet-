import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AgentsModule } from './agents/agents.module';
import { MemoryModule } from './memory/memory.module';
import { TasksModule } from './tasks/tasks.module';
import { ReportsModule } from './reports/reports.module';
import { AgentCoreModule } from './agent-core/agent-core.module';
import { CeoModule } from './ceo/ceo.module';
import { FactoryModule } from './factory/factory.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    AgentsModule,
    MemoryModule,
    TasksModule,
    ReportsModule,
    AgentCoreModule,
    CeoModule,
    FactoryModule,
  ],
})
export class AppModule {}
