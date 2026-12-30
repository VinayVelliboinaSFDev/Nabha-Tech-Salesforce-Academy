import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminCmsService } from './admin.cms.service';
import {
  AdminAuditQueryDto,
  CreateCmsItemDto,
  ListCmsItemsQueryDto,
  TransitionCmsStatusDto,
  UpdateCmsItemDto,
} from './admin.dto';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly cmsService: AdminCmsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Admin overview with user, session, and CMS status counts' })
  getOverview() {
    return this.cmsService.getOverview();
  }

  @Get('cms/items')
  @ApiOperation({ summary: 'List CMS items across courses, lessons, projects, questions, quizzes, and diagrams' })
  listItems(@Query() query: ListCmsItemsQueryDto) {
    return this.cmsService.listItems(query);
  }

  @Post('cms/items')
  @ApiOperation({ summary: 'Create a new draft CMS content item with version 1 snapshot' })
  createItem(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCmsItemDto,
  ) {
    return this.cmsService.createItem(user.id, dto);
  }

  @Get('cms/items/:id')
  @ApiOperation({ summary: 'Get CMS item for editing or preview' })
  getItem(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getItem(id);
  }

  @Put('cms/items/:id')
  @ApiOperation({ summary: 'Update CMS item and record a new immutable version snapshot' })
  updateItem(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateCmsItemDto,
  ) {
    return this.cmsService.updateItem(user.id, id, dto);
  }

  @Post('cms/items/:id/transition')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Transition CMS item workflow status (DRAFT/IN_REVIEW/PUBLISHED/ARCHIVED)' })
  transitionStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: TransitionCmsStatusDto,
  ) {
    return this.cmsService.transitionStatus(user.id, id, dto);
  }

  @Get('cms/items/:id/versions')
  @ApiOperation({ summary: 'Get immutable version history for a CMS item' })
  listVersions(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.listVersions(id);
  }

  @Post('cms/items/:id/rollback/:version')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Non-destructively roll back a CMS item to a prior version' })
  rollbackToVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('version', ParseIntPipe) version: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.cmsService.rollbackToVersion(user.id, id, version);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List paginated admin CMS audit logs' })
  listAuditLogs(@Query() query: AdminAuditQueryDto) {
    return this.cmsService.listAuditLogs(query.page, query.limit);
  }
}
