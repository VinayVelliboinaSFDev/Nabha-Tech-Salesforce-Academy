import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import {
  CreateMockSessionDto,
  ListQuestionsQueryDto,
  SubmitMockSessionDto,
} from './interviews.dto';
import { InterviewsService } from './interviews.service';

@ApiTags('interviews')
@Controller('interviews')
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Get('meta')
  @ApiOperation({ summary: 'Get question bank categories, counts, and scoring rubric' })
  getMeta() {
    return this.interviewsService.getMeta();
  }

  @Get('questions')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Search and filter Salesforce interview questions' })
  listQuestions(
    @Query() query: ListQuestionsQueryDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    return this.interviewsService.listQuestions(query, user?.id);
  }

  @Get('questions/:id')
  @ApiOperation({ summary: 'Get a single interview question by ID' })
  getQuestion(@Param('id') id: string) {
    return this.interviewsService.getQuestionById(id);
  }

  @Post('questions/:id/bookmark')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bookmark an interview question' })
  addBookmark(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.interviewsService.addBookmark(user.id, id);
  }

  @Delete('questions/:id/bookmark')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove bookmark from an interview question' })
  removeBookmark(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.interviewsService.removeBookmark(user.id, id);
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List current user mock interview sessions' })
  listSessions(@CurrentUser() user: AuthenticatedUser) {
    return this.interviewsService.listSessions(user.id);
  }

  @Post('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start a new mock interview session' })
  createSession(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMockSessionDto,
  ) {
    return this.interviewsService.createSession(user.id, dto);
  }

  @Get('sessions/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a single mock interview session with questions' })
  getSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.interviewsService.getSession(user.id, id);
  }

  @Post('sessions/:id/submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit self-scored answers for a mock interview session' })
  submitSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitMockSessionDto,
  ) {
    return this.interviewsService.submitSession(user.id, id, dto);
  }
}
