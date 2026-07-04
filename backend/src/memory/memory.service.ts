import { Injectable } from '@nestjs/common';
import { Memory, MemoryType } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { SaveMemoryDto } from './dto/save-memory.dto';

/**
 * MEM-001 - Memory & Knowledge AI.
 *
 * MVP implementation stores memories as rows in Postgres and searches them with a
 * simple case-insensitive text match. This keeps the interface (save/get/search)
 * stable so it can be swapped for a vector-store-backed implementation later
 * without touching any callers.
 */
@Injectable()
export class MemoryService {
  constructor(private readonly prisma: PrismaService) {}

  async saveMemory(organizationId: string, dto: SaveMemoryDto): Promise<Memory> {
    return this.prisma.memory.create({
      data: {
        organizationId,
        agentId: dto.agentId ?? null,
        type: dto.type ?? MemoryType.GENERAL,
        content: dto.content,
        metadata: dto.metadata as never,
      },
    });
  }

  async getMemory(organizationId: string, id: string): Promise<Memory | null> {
    return this.prisma.memory.findFirst({ where: { id, organizationId } });
  }

  async listMemory(organizationId: string, type?: MemoryType): Promise<Memory[]> {
    return this.prisma.memory.findMany({
      where: { organizationId, ...(type ? { type } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async searchMemory(organizationId: string, query: string): Promise<Memory[]> {
    if (!query.trim()) return this.listMemory(organizationId);
    return this.prisma.memory.findMany({
      where: {
        organizationId,
        content: { contains: query, mode: 'insensitive' },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
