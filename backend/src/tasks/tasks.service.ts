import { Injectable, NotFoundException } from '@nestjs/common';
import { Task, TaskStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(organizationId: string, id: string): Promise<Task> {
    const task = await this.prisma.task.findFirst({ where: { id, organizationId } });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async create(
    organizationId: string,
    dto: CreateTaskDto,
    createdById?: string,
  ): Promise<Task> {
    return this.prisma.task.create({
      data: {
        organizationId,
        title: dto.title,
        description: dto.description,
        agentId: dto.agentId ?? null,
        createdById: createdById ?? null,
      },
    });
  }

  async updateStatus(id: string, status: TaskStatus, result?: string): Promise<Task> {
    return this.prisma.task.update({
      where: { id },
      data: { status, ...(result !== undefined ? { result } : {}) },
    });
  }
}
