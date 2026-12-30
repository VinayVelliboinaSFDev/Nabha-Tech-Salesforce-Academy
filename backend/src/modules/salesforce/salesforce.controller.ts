import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  AuditLogQueryDto,
  OAuthCallbackQueryDto,
  RunSoqlQueryDto,
  SalesforceConfigResponseDto,
  SalesforceConnectResponseDto,
  SalesforceConnectionSummaryDto,
  SalesforceStatusResponseDto,
} from './salesforce.dto';
import { SalesforceService } from './salesforce.service';

@ApiTags('salesforce-integration')
@Controller('integrations/salesforce')
export class SalesforceController {
  constructor(private readonly salesforceService: SalesforceService) {}

  @Get('config')
  @ApiOperation({
    summary: 'Get non-secret Salesforce OAuth configuration & approved operations',
  })
  @ApiOkResponse({ type: SalesforceConfigResponseDto })
  getConfig(): SalesforceConfigResponseDto {
    return this.salesforceService.getPublicConfig();
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get Salesforce connection status for current user' })
  @ApiOkResponse({ type: SalesforceStatusResponseDto })
  getStatus(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<SalesforceStatusResponseDto> {
    return this.salesforceService.getStatus(user.id);
  }

  @Post('connect')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Initiate Salesforce OAuth 2.0 Web Server Flow with PKCE',
  })
  @ApiOkResponse({ type: SalesforceConnectResponseDto })
  connect(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<SalesforceConnectResponseDto> {
    return this.salesforceService.initiateOAuth(user.id);
  }

  @Get('callback')
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @ApiOperation({
    summary: 'OAuth 2.0 callback handler (validates state & PKCE verifier)',
  })
  async callback(
    @Query() query: OAuthCallbackQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.salesforceService.handleOAuthCallback({
      code: query.code,
      state: query.state,
      error: query.error,
      errorDescription: query.error_description,
    });
    res.redirect(result.redirectUrl);
  }

  @Get('connection')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get active Salesforce Developer Org summary (never returns tokens)',
  })
  @ApiOkResponse({ type: SalesforceConnectionSummaryDto })
  getConnection(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<SalesforceConnectionSummaryDto> {
    return this.salesforceService.getConnection(user.id);
  }

  @Delete('connection')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Disconnect Developer Org and revoke OAuth token at Salesforce',
  })
  disconnect(@CurrentUser() user: AuthenticatedUser) {
    return this.salesforceService.disconnect(user.id);
  }

  @Get('ops/limits')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Approved read-only op: inspect org limits' })
  getLimits(@CurrentUser() user: AuthenticatedUser) {
    return this.salesforceService.getOrgLimits(user.id);
  }

  @Get('ops/sobjects')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Approved read-only op: list queryable SObjects' })
  listSObjects(@CurrentUser() user: AuthenticatedUser) {
    return this.salesforceService.listSObjects(user.id);
  }

  @Get('ops/describe/:sobject')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Approved read-only op: describe an SObject' })
  describeSObject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sobject') sobject: string,
  ) {
    return this.salesforceService.describeSObject(user.id, sobject);
  }

  @Post('ops/query')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Approved read-only op: execute restricted SOQL SELECT query',
  })
  runQuery(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunSoqlQueryDto,
  ) {
    return this.salesforceService.runReadOnlyQuery(user.id, dto.query);
  }

  @Get('audit-logs')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List paginated Salesforce integration audit logs' })
  listAuditLogs(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: AuditLogQueryDto,
  ) {
    return this.salesforceService.listAuditLogs(
      user.id,
      query.page,
      query.limit,
    );
  }
}
