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
  Req,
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
import type { Request, Response } from 'express';
import { getEnv } from '../../config/env';
import type { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  AuditLogQueryDto,
  ConnectSalesforceDto,
  DeployApexClassDto,
  ExecuteAnonymousApexDto,
  OAuthCallbackQueryDto,
  RunSoqlQueryDto,
  SalesforceConfigResponseDto,
  SalesforceConnectResponseDto,
  SalesforceConnectionSummaryDto,
  SalesforceStatusResponseDto,
} from './salesforce.dto';
import { SALESFORCE_GUEST_COOKIE_NAME } from './salesforce-guest-session.store';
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
    if (result.guestSessionCookie) {
      const env = getEnv();
      res.cookie(SALESFORCE_GUEST_COOKIE_NAME, result.guestSessionCookie.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.NODE_ENV === 'production',
        expires: result.guestSessionCookie.expiresAt,
        path: '/api/v1/integrations/salesforce',
      });
    }
    res.redirect(result.redirectUrl);
  }

  private getGuestCookie(req: Request): string | undefined {
    const cookies = (req as Request & { cookies?: Record<string, string> })
      .cookies;
    return cookies?.[SALESFORCE_GUEST_COOKIE_NAME];
  }

  @Get('guest/status')
  @ApiOperation({
    summary:
      'Get temporary Workbench-style Salesforce session status (no Nabha Tech account required)',
  })
  @ApiOkResponse({ type: SalesforceStatusResponseDto })
  getGuestStatus(@Req() req: Request): SalesforceStatusResponseDto {
    return this.salesforceService.getGuestStatus(this.getGuestCookie(req));
  }

  @Post('guest/connect')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Initiate direct Salesforce OAuth 2.0 + PKCE connection (temporary server-encrypted session)',
  })
  @ApiOkResponse({ type: SalesforceConnectResponseDto })
  connectGuest(
    @Body() dto: ConnectSalesforceDto,
  ): SalesforceConnectResponseDto {
    return this.salesforceService.initiateGuestOAuth(dto?.environment);
  }

  @Delete('guest/connection')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary:
      'End temporary Salesforce session, revoke token at Salesforce, and clear cookie',
  })
  async disconnectGuest(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const env = getEnv();
    const out = await this.salesforceService.disconnectGuest(
      this.getGuestCookie(req),
    );
    res.clearCookie(SALESFORCE_GUEST_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/api/v1/integrations/salesforce',
    });
    return out;
  }

  @Get('guest/ops/limits')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Guest session read-only op: inspect org limits' })
  getGuestLimits(@Req() req: Request) {
    return this.salesforceService.getGuestOrgLimits(this.getGuestCookie(req));
  }

  @Get('guest/ops/sobjects')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Guest session read-only op: list SObjects' })
  listGuestSObjects(@Req() req: Request) {
    return this.salesforceService.listGuestSObjects(this.getGuestCookie(req));
  }

  @Get('guest/ops/describe/:sobject')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Guest session read-only op: describe SObject' })
  describeGuestSObject(
    @Req() req: Request,
    @Param('sobject') sobject: string,
  ) {
    return this.salesforceService.describeGuestSObject(
      this.getGuestCookie(req),
      sobject,
    );
  }

  @Post('guest/ops/query')
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Guest session read-only op: execute restricted SOQL SELECT query',
  })
  runGuestQuery(@Req() req: Request, @Body() dto: RunSoqlQueryDto) {
    return this.salesforceService.runGuestReadOnlyQuery(
      this.getGuestCookie(req),
      dto.query,
    );
  }

  @Get('guest/ops/apex-classes')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Guest session: list custom Apex classes via Tooling API' })
  listGuestApexClasses(@Req() req: Request) {
    return this.salesforceService.listGuestApexClasses(
      this.getGuestCookie(req),
    );
  }

  @Get('guest/ops/apex-classes/:id')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Guest session: fetch full Apex class body via Tooling API' })
  getGuestApexClass(@Req() req: Request, @Param('id') id: string) {
    return this.salesforceService.getGuestApexClass(
      this.getGuestCookie(req),
      id,
    );
  }

  @Post('guest/ops/apex/execute')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Guest session (explicit confirmation): execute anonymous Apex live in connected Salesforce org',
  })
  executeGuestApex(
    @Req() req: Request,
    @Body() dto: ExecuteAnonymousApexDto,
  ) {
    return this.salesforceService.executeGuestAnonymousApex(
      this.getGuestCookie(req),
      dto.code,
    );
  }

  @Post('guest/ops/apex-classes/deploy')
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Guest session (explicit confirmation): create or update an Apex class in connected Salesforce org via Tooling API',
  })
  deployGuestApexClass(
    @Req() req: Request,
    @Body() dto: DeployApexClassDto,
  ) {
    return this.salesforceService.deployGuestApexClass(
      this.getGuestCookie(req),
      dto,
    );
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

  @Get('ops/apex-classes')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'List custom Apex classes via Tooling API' })
  listApexClasses(@CurrentUser() user: AuthenticatedUser) {
    return this.salesforceService.listApexClasses(user.id);
  }

  @Get('ops/apex-classes/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Fetch full Apex class source via Tooling API' })
  getApexClass(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.salesforceService.getApexClass(user.id, id);
  }

  @Post('ops/apex/execute')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Explicit confirmation: execute anonymous Apex live in connected Salesforce org',
  })
  executeApex(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ExecuteAnonymousApexDto,
  ) {
    return this.salesforceService.executeAnonymousApex(user.id, dto.code);
  }

  @Post('ops/apex-classes/deploy')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Explicit confirmation: create or update an Apex class in connected Salesforce org via Tooling API',
  })
  deployApexClass(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: DeployApexClassDto,
  ) {
    return this.salesforceService.deployApexClass(user.id, dto);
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
