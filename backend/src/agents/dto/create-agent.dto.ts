import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateAgentDto {
  @IsString()
  name: string;

  @IsString()
  department: string;

  @IsString()
  role: string;

  @IsString()
  systemPrompt: string;

  @IsArray()
  @IsOptional()
  tools?: string[];

  @IsBoolean()
  @IsOptional()
  memoryAccess?: boolean;
}
