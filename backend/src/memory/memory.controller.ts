import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { MemoryService } from './memory.service';
import { SaveMemoryDto } from './dto/save-memory.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/auth.types';
import { MemoryType } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('memory')
export class MemoryController {
  constructor(private readonly memoryService: MemoryService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query('type') type?: MemoryType) {
    return this.memoryService.listMemory(user.organizationId, type);
  }

  @Get('search')
  search(@CurrentUser() user: AuthUser, @Query('q') q = '') {
    return this.memoryService.searchMemory(user.organizationId, q);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.memoryService.getMemory(user.organizationId, id);
  }

  @Post()
  save(@CurrentUser() user: AuthUser, @Body() dto: SaveMemoryDto) {
    return this.memoryService.saveMemory(user.organizationId, dto);
  }
}
