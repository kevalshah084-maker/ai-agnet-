import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { MemoryType } from '@prisma/client';

export class SaveMemoryDto {
  @IsString()
  content: string;

  @IsEnum(MemoryType)
  @IsOptional()
  type?: MemoryType;

  @IsString()
  @IsOptional()
  agentId?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
