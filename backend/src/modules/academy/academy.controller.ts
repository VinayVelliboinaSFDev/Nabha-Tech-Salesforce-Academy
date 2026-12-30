import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  OptionalJwtAuthGuard,
  type RequestWithOptionalUser,
} from '../auth/guards/optional-jwt-auth.guard';
import { ListCoursesQueryDto } from './academy.dto';
import { AcademyService } from './academy.service';

@ApiTags('academy')
@ApiBearerAuth()
@Controller('academy')
@UseGuards(OptionalJwtAuthGuard)
export class AcademyController {
  constructor(private readonly academyService: AcademyService) {}

  @Get('courses')
  listCourses(@Query() query: ListCoursesQueryDto) {
    return this.academyService.listCourses(query);
  }

  @Get('courses/:slug')
  getCourse(
    @Param('slug') slug: string,
    @Req() req: RequestWithOptionalUser,
  ) {
    return this.academyService.getCourseBySlug(slug, req.user);
  }

  @Get('lessons/:slug')
  getLesson(
    @Param('slug') slug: string,
    @Req() req: RequestWithOptionalUser,
  ) {
    return this.academyService.getLessonBySlug(slug, req.user);
  }
}
