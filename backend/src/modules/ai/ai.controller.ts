import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AskAssistantDto } from './ai.dto';
import { AiAssistantService } from './ai.service';

@ApiTags('ai-assistant')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiAssistantService) {}

  @Get('config')
  @ApiOperation({ summary: 'Get non-secret AI assistant provider config and privacy controls' })
  getConfig() {
    return this.aiService.getPublicConfig();
  }

  @Post('ask')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ask the grounded contextual AI learning assistant' })
  ask(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AskAssistantDto,
  ) {
    return this.aiService.ask(user.id, dto);
  }

  @Get('usage/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user AI quota, token, and cost observability stats' })
  getMyUsage(@CurrentUser() user: AuthenticatedUser) {
    return this.aiService.getMyUsage(user.id);
  }
}
