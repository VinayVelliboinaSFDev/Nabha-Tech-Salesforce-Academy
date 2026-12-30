import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SubmitCodingChallengeDto, SubmitQuizDto } from './challenges.dto';
import { ChallengesService } from './challenges.service';

@ApiTags('challenges-analytics')
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get('quizzes')
  @ApiOperation({ summary: 'List published quizzes (no answers exposed)' })
  listQuizzes() {
    return this.challengesService.listQuizzes();
  }

  @Get('quizzes/:slug')
  @ApiOperation({ summary: 'Get quiz questions (correct answers omitted)' })
  getQuiz(@Param('slug') slug: string) {
    return this.challengesService.getQuizForAttempt(slug);
  }

  @Post('quizzes/:slug/submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Grade quiz submission server-side & persist attempt' })
  submitQuiz(
    @Param('slug') slug: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SubmitQuizDto,
  ) {
    return this.challengesService.submitQuiz(user.id, slug, dto);
  }

  @Get('coding')
  @ApiOperation({ summary: 'List coding challenges (hidden tests omitted)' })
  listCodingChallenges() {
    return this.challengesService.listCodingChallenges();
  }

  @Get('coding/:slug')
  @ApiOperation({ summary: 'Get coding challenge details (hidden tests omitted)' })
  getCodingChallenge(@Param('slug') slug: string) {
    return this.challengesService.getCodingChallenge(slug);
  }

  @Post('coding/:slug/submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Safely evaluate coding challenge server-side against public & hidden tests',
  })
  submitCodingChallenge(
    @Param('slug') slug: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SubmitCodingChallengeDto,
  ) {
    return this.challengesService.submitCodingChallenge(user.id, slug, dto);
  }

  @Get('analytics/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get learning analytics & achievements from actual user activity' })
  getMyAnalytics(@CurrentUser() user: AuthenticatedUser) {
    return this.challengesService.getMyAnalytics(user.id);
  }
}
