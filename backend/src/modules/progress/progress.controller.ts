import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpsertNoteDto, UpsertProgressDto } from './progress.dto';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@ApiBearerAuth()
@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('me')
  getMyDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.progressService.getMyDashboard(user.id);
  }

  @Put('lessons/:lessonId')
  upsertProgress(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpsertProgressDto,
  ) {
    return this.progressService.upsertProgress(lessonId, user, dto);
  }

  @Post('lessons/:lessonId/bookmark')
  addBookmark(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.progressService.addBookmark(lessonId, user);
  }

  @Delete('lessons/:lessonId/bookmark')
  removeBookmark(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.progressService.removeBookmark(lessonId, user.id);
  }

  @Put('lessons/:lessonId/note')
  upsertNote(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpsertNoteDto,
  ) {
    return this.progressService.upsertNote(lessonId, user, dto);
  }

  @Delete('lessons/:lessonId/note')
  deleteNote(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.progressService.deleteNote(lessonId, user.id);
  }
}
