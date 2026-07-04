import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CeoService } from './ceo.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser } from '../auth/auth.types';

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class CeoController {
  constructor(private readonly ceoService: CeoService) {}

  @Get('history')
  history(@CurrentUser() user: AuthUser) {
    return this.ceoService.getChatHistory(user.organizationId);
  }

  @Post()
  send(@CurrentUser() user: AuthUser, @Body() dto: ChatMessageDto) {
    return this.ceoService.handleFounderRequest(user.organizationId, dto.message);
  }
}
