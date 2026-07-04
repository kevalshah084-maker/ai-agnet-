import { Injectable } from '@nestjs/common';
import { Report } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string): Promise<Report[]> {
    return this.prisma.report.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    organizationId: string,
    title: string,
    summary: string,
    agentId?: string,
  ): Promise<Report> {
    return this.prisma.report.create({
      data: { organizationId, title, summary, agentId: agentId ?? null },
    });
  }
}
