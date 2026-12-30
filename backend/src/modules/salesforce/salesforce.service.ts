import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  Prisma,
  SalesforceAuditStatus,
  SalesforceConnectionStatus,
} from '@prisma/client';
import { getEnv } from '../../config/env';
import { PrismaService } from '../../prisma/prisma.service';
import { SalesforceClient } from './salesforce.client';
import {
  decryptSecret,
  encryptSecret,
  generateOAuthState,
  generatePkcePair,
  hashOAuthState,
  parseEncryptionKey,
} from './salesforce.crypto';
import type {
  SalesforceConfigResponseDto,
  SalesforceConnectResponseDto,
  SalesforceConnectionSummaryDto,
  SalesforceStatusResponseDto,
} from './salesforce.dto';
import {
  APPROVED_OPERATIONS_CATALOG,
  parseAndValidateScopes,
  validateReadOnlySoql,
  validateSalesforceUrl,
  validateSObjectName,
} from './salesforce.validators';

interface ResolvedSalesforceConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  loginUrl: string;
  apiVersion: string;
  scopes: string[];
  encryptionKey: Buffer;
  stateTtlMinutes: number;
  timeoutMs: number;
  frontendUrl: string;
}

@Injectable()
export class SalesforceService {
  private readonly logger = new Logger(SalesforceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly client: SalesforceClient,
  ) {}

  private getConfigStatus(): {
    configured: boolean;
    missingEnvVars: string[];
    loginUrl: string;
    apiVersion: string;
    redirectUri: string | null;
    approvedScopes: string[];
  } {
    const env = getEnv();
    const missingEnvVars: string[] = [];
    if (!env.SF_CLIENT_ID?.trim()) missingEnvVars.push('SF_CLIENT_ID');
    if (!env.SF_CLIENT_SECRET?.trim()) missingEnvVars.push('SF_CLIENT_SECRET');
    if (!env.SF_REDIRECT_URI?.trim()) missingEnvVars.push('SF_REDIRECT_URI');
    if (!env.SF_TOKEN_ENCRYPTION_KEY?.trim()) {
      missingEnvVars.push('SF_TOKEN_ENCRYPTION_KEY');
    } else {
      try {
        parseEncryptionKey(env.SF_TOKEN_ENCRYPTION_KEY);
      } catch {
        missingEnvVars.push('SF_TOKEN_ENCRYPTION_KEY (invalid 32-byte key)');
      }
    }

    let approvedScopes: string[] = [];
    try {
      approvedScopes = parseAndValidateScopes(env.SF_SCOPES);
    } catch {
      missingEnvVars.push('SF_SCOPES (invalid scope allowlist)');
    }

    return {
      configured: missingEnvVars.length === 0,
      missingEnvVars,
      loginUrl: env.SF_LOGIN_URL,
      apiVersion: env.SF_API_VERSION,
      redirectUri: env.SF_REDIRECT_URI ?? null,
      approvedScopes,
    };
  }

  private requireConfig(): ResolvedSalesforceConfig {
    const env = getEnv();
    const status = this.getConfigStatus();
    if (!status.configured) {
      throw new ServiceUnavailableException(
        `Salesforce Developer Org integration is not configured on the server. Missing/invalid: ${status.missingEnvVars.join(', ')}`,
      );
    }

    return {
      clientId: env.SF_CLIENT_ID!.trim(),
      clientSecret: env.SF_CLIENT_SECRET!.trim(),
      redirectUri: env.SF_REDIRECT_URI!.trim(),
      loginUrl: validateSalesforceUrl(env.SF_LOGIN_URL),
      apiVersion: env.SF_API_VERSION,
      scopes: status.approvedScopes,
      encryptionKey: parseEncryptionKey(env.SF_TOKEN_ENCRYPTION_KEY),
      stateTtlMinutes: env.SF_OAUTH_STATE_TTL_MINUTES,
      timeoutMs: env.SF_HTTP_TIMEOUT_MS,
      frontendUrl: env.FRONTEND_URL,
    };
  }

  getPublicConfig(): SalesforceConfigResponseDto {
    const status = this.getConfigStatus();
    return {
      configured: status.configured,
      missingEnvVars: status.missingEnvVars,
      loginUrl: status.loginUrl,
      apiVersion: status.apiVersion,
      approvedScopes: status.approvedScopes,
      redirectUri: status.redirectUri,
      apexExecutionSupported: false,
      approvedOperations: APPROVED_OPERATIONS_CATALOG.map((op) => ({
        ...op,
        path: op.path.replace('{version}', status.apiVersion),
      })),
    };
  }

  private toConnectionSummary(conn: {
    id: string;
    orgId: string;
    sfUserId: string;
    sfUsername: string;
    displayName: string;
    instanceUrl: string;
    loginUrl: string;
    scopes: string;
    status: SalesforceConnectionStatus;
    connectedAt: Date;
    lastUsedAt: Date | null;
    revokedAt: Date | null;
    lastError: string | null;
  }): SalesforceConnectionSummaryDto {
    return {
      id: conn.id,
      orgId: conn.orgId,
      sfUserId: conn.sfUserId,
      sfUsername: conn.sfUsername,
      displayName: conn.displayName,
      instanceUrl: conn.instanceUrl,
      loginUrl: conn.loginUrl,
      scopes: conn.scopes
        .split(/\s+/)
        .map((s) => s.trim())
        .filter(Boolean),
      status: conn.status,
      connectedAt: conn.connectedAt.toISOString(),
      lastUsedAt: conn.lastUsedAt ? conn.lastUsedAt.toISOString() : null,
      revokedAt: conn.revokedAt ? conn.revokedAt.toISOString() : null,
      lastError: conn.lastError,
    };
  }

  private async logAudit(entry: {
    userId: string;
    connectionId?: string | null;
    action: string;
    status: SalesforceAuditStatus;
    target?: string | null;
    durationMs?: number | null;
    errorMessage?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    try {
      await this.prisma.salesforceAuditLog.create({
        data: {
          userId: entry.userId,
          connectionId: entry.connectionId ?? null,
          action: entry.action,
          status: entry.status,
          target: entry.target ?? null,
          durationMs: entry.durationMs ?? null,
          errorMessage: entry.errorMessage ?? null,
          metadata: entry.metadata as Prisma.InputJsonValue | undefined,
        },
      });
    } catch (error) {
      this.logger.warn(
        `Failed to persist Salesforce audit log for action=${entry.action}: ${error instanceof Error ? error.message : 'unknown'}`,
      );
    }
  }

  async getStatus(userId: string): Promise<SalesforceStatusResponseDto> {
    const configStatus = this.getConfigStatus();
    const connection = await this.prisma.salesforceConnection.findUnique({
      where: { userId },
      select: {
        id: true,
        orgId: true,
        sfUserId: true,
        sfUsername: true,
        displayName: true,
        instanceUrl: true,
        loginUrl: true,
        scopes: true,
        status: true,
        connectedAt: true,
        lastUsedAt: true,
        revokedAt: true,
        lastError: true,
      },
    });

    return {
      configured: configStatus.configured,
      connected: connection?.status === SalesforceConnectionStatus.CONNECTED,
      connection: connection ? this.toConnectionSummary(connection) : null,
    };
  }

  async getConnection(userId: string): Promise<SalesforceConnectionSummaryDto> {
    const connection = await this.prisma.salesforceConnection.findUnique({
      where: { userId },
      select: {
        id: true,
        orgId: true,
        sfUserId: true,
        sfUsername: true,
        displayName: true,
        instanceUrl: true,
        loginUrl: true,
        scopes: true,
        status: true,
        connectedAt: true,
        lastUsedAt: true,
        revokedAt: true,
        lastError: true,
      },
    });

    if (!connection) {
      throw new NotFoundException('No Salesforce Developer Org is connected.');
    }

    return this.toConnectionSummary(connection);
  }

  async initiateOAuth(userId: string): Promise<SalesforceConnectResponseDto> {
    const config = this.requireConfig();
    const rawState = generateOAuthState();
    const stateHash = hashOAuthState(rawState);
    const { codeVerifier, codeChallenge, codeChallengeMethod } =
      generatePkcePair();
    const encryptedVerifier = encryptSecret(codeVerifier, config.encryptionKey);
    const expiresAt = new Date(
      Date.now() + config.stateTtlMinutes * 60 * 1000,
    );

    await this.prisma.salesforceOAuthState.create({
      data: {
        stateHash,
        userId,
        encryptedVerifier,
        redirectUri: config.redirectUri,
        scopes: config.scopes.join(' '),
        expiresAt,
      },
    });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      scope: config.scopes.join(' '),
      state: rawState,
      code_challenge: codeChallenge,
      code_challenge_method: codeChallengeMethod,
      prompt: 'login consent',
    });

    await this.logAudit({
      userId,
      action: 'OAUTH_INITIATED',
      status: SalesforceAuditStatus.SUCCESS,
      target: config.loginUrl,
      metadata: { scopes: config.scopes },
    });

    return {
      authorizationUrl: `${config.loginUrl}/services/oauth2/authorize?${params.toString()}`,
      expiresAt: expiresAt.toISOString(),
    };
  }

  buildFrontendRedirect(
    status: 'connected' | 'error',
    reason?: string,
  ): string {
    const env = getEnv();
    const url = new URL('/integrations/salesforce', env.FRONTEND_URL);
    url.searchParams.set('status', status);
    if (reason) {
      url.searchParams.set('reason', reason.slice(0, 120));
    }
    return url.toString();
  }

  async handleOAuthCallback(params: {
    code?: string;
    state?: string;
    error?: string;
    errorDescription?: string;
  }): Promise<{ redirectUrl: string }> {
    const config = this.requireConfig();

    if (!params.state) {
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'missing_state'),
      };
    }

    const stateHash = hashOAuthState(params.state);
    const stateRecord = await this.prisma.salesforceOAuthState.findUnique({
      where: { stateHash },
    });

    if (!stateRecord) {
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'invalid_state'),
      };
    }

    if (stateRecord.consumedAt) {
      await this.logAudit({
        userId: stateRecord.userId,
        action: 'OAUTH_CALLBACK',
        status: SalesforceAuditStatus.DENIED,
        errorMessage: 'OAuth state token was already consumed (replay attempt).',
      });
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'state_replayed'),
      };
    }

    if (stateRecord.expiresAt.getTime() < Date.now()) {
      await this.logAudit({
        userId: stateRecord.userId,
        action: 'OAUTH_CALLBACK',
        status: SalesforceAuditStatus.DENIED,
        errorMessage: 'OAuth state token expired.',
      });
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'state_expired'),
      };
    }

    // Validate stored redirect URI still matches server configuration.
    if (stateRecord.redirectUri !== config.redirectUri) {
      await this.logAudit({
        userId: stateRecord.userId,
        action: 'OAUTH_CALLBACK',
        status: SalesforceAuditStatus.DENIED,
        errorMessage: 'OAuth redirect URI mismatch.',
      });
      return {
        redirectUrl: this.buildFrontendRedirect(
          'error',
          'redirect_uri_mismatch',
        ),
      };
    }

    // Atomically mark state consumed so concurrent replays cannot succeed.
    const updateResult = await this.prisma.salesforceOAuthState.updateMany({
      where: {
        id: stateRecord.id,
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });
    if (updateResult.count === 0) {
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'state_replayed'),
      };
    }

    if (params.error) {
      await this.logAudit({
        userId: stateRecord.userId,
        action: 'OAUTH_CALLBACK',
        status: SalesforceAuditStatus.FAILURE,
        errorMessage: params.errorDescription || params.error,
      });
      return {
        redirectUrl: this.buildFrontendRedirect('error', params.error),
      };
    }

    if (!params.code) {
      await this.logAudit({
        userId: stateRecord.userId,
        action: 'OAUTH_CALLBACK',
        status: SalesforceAuditStatus.FAILURE,
        errorMessage: 'Missing authorization code.',
      });
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'missing_code'),
      };
    }

    try {
      const codeVerifier = decryptSecret(
        stateRecord.encryptedVerifier,
        config.encryptionKey,
      );

      const tokenResponse = await this.client.exchangeAuthorizationCode({
        loginUrl: config.loginUrl,
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        redirectUri: config.redirectUri,
        code: params.code,
        codeVerifier,
        timeoutMs: config.timeoutMs,
      });

      const userInfo = await this.client.fetchUserInfo({
        instanceUrl: tokenResponse.instance_url,
        accessToken: tokenResponse.access_token,
        timeoutMs: config.timeoutMs,
      });

      const encryptedAccessToken = encryptSecret(
        tokenResponse.access_token,
        config.encryptionKey,
      );
      const encryptedRefreshToken = tokenResponse.refresh_token
        ? encryptSecret(tokenResponse.refresh_token, config.encryptionKey)
        : null;

      const connection = await this.prisma.salesforceConnection.upsert({
        where: { userId: stateRecord.userId },
        create: {
          userId: stateRecord.userId,
          orgId: userInfo.organization_id,
          sfUserId: userInfo.user_id,
          sfUsername: userInfo.preferred_username ?? userInfo.email ?? userInfo.user_id,
          displayName: userInfo.name ?? userInfo.preferred_username ?? 'Salesforce User',
          instanceUrl: tokenResponse.instance_url,
          loginUrl: config.loginUrl,
          scopes: tokenResponse.scope ?? stateRecord.scopes,
          encryptedAccessToken,
          encryptedRefreshToken,
          status: SalesforceConnectionStatus.CONNECTED,
          connectedAt: new Date(),
          lastUsedAt: new Date(),
          revokedAt: null,
          lastError: null,
        },
        update: {
          orgId: userInfo.organization_id,
          sfUserId: userInfo.user_id,
          sfUsername: userInfo.preferred_username ?? userInfo.email ?? userInfo.user_id,
          displayName: userInfo.name ?? userInfo.preferred_username ?? 'Salesforce User',
          instanceUrl: tokenResponse.instance_url,
          loginUrl: config.loginUrl,
          scopes: tokenResponse.scope ?? stateRecord.scopes,
          encryptedAccessToken,
          encryptedRefreshToken,
          status: SalesforceConnectionStatus.CONNECTED,
          connectedAt: new Date(),
          lastUsedAt: new Date(),
          revokedAt: null,
          lastError: null,
        },
      });

      await this.logAudit({
        userId: stateRecord.userId,
        connectionId: connection.id,
        action: 'OAUTH_CONNECTED',
        status: SalesforceAuditStatus.SUCCESS,
        target: connection.instanceUrl,
        metadata: {
          orgId: connection.orgId,
          scopes: connection.scopes,
        },
      });

      return { redirectUrl: this.buildFrontendRedirect('connected') };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'OAuth token exchange failed';
      await this.logAudit({
        userId: stateRecord.userId,
        action: 'OAUTH_CONNECTED',
        status: SalesforceAuditStatus.FAILURE,
        errorMessage: message,
      });
      return {
        redirectUrl: this.buildFrontendRedirect('error', 'exchange_failed'),
      };
    }
  }

  async disconnect(userId: string): Promise<{ message: string; remoteRevoked: boolean }> {
    const connection = await this.prisma.salesforceConnection.findUnique({
      where: { userId },
    });

    if (!connection) {
      throw new NotFoundException('No Salesforce Developer Org is connected.');
    }

    let remoteRevoked = false;
    const env = getEnv();
    const tokenToRevoke =
      connection.encryptedRefreshToken ?? connection.encryptedAccessToken;

    if (tokenToRevoke && env.SF_TOKEN_ENCRYPTION_KEY?.trim()) {
      try {
        const key = parseEncryptionKey(env.SF_TOKEN_ENCRYPTION_KEY);
        const rawToken = decryptSecret(tokenToRevoke, key);
        remoteRevoked = await this.client.revokeToken({
          loginUrl: connection.loginUrl,
          token: rawToken,
          timeoutMs: env.SF_HTTP_TIMEOUT_MS,
        });
      } catch (error) {
        this.logger.warn(
          `Remote Salesforce revocation did not complete cleanly: ${error instanceof Error ? error.message : 'unknown'}`,
        );
      }
    }

    await this.prisma.salesforceConnection.update({
      where: { id: connection.id },
      data: {
        encryptedAccessToken: null,
        encryptedRefreshToken: null,
        status: SalesforceConnectionStatus.REVOKED,
        revokedAt: new Date(),
        lastError: null,
      },
    });

    await this.logAudit({
      userId,
      connectionId: connection.id,
      action: 'OAUTH_DISCONNECTED',
      status: SalesforceAuditStatus.SUCCESS,
      target: connection.instanceUrl,
      metadata: { remoteRevoked },
    });

    return {
      message: remoteRevoked
        ? 'Salesforce Developer Org disconnected and OAuth token revoked.'
        : 'Salesforce Developer Org disconnected locally. Stored tokens have been cleared.',
      remoteRevoked,
    };
  }

  private async executeWithAutoRefresh<T>(
    userId: string,
    action: string,
    target: string,
    run: (ctx: {
      instanceUrl: string;
      accessToken: string;
      apiVersion: string;
      timeoutMs: number;
    }) => Promise<{ data: T; durationMs: number }>,
  ): Promise<T> {
    const config = this.requireConfig();
    const connection = await this.prisma.salesforceConnection.findUnique({
      where: { userId },
    });

    if (
      !connection ||
      connection.status !== SalesforceConnectionStatus.CONNECTED ||
      !connection.encryptedAccessToken
    ) {
      await this.logAudit({
        userId,
        connectionId: connection?.id ?? null,
        action,
        status: SalesforceAuditStatus.DENIED,
        target,
        errorMessage: 'No active Salesforce Developer Org connection.',
      });
      throw new NotFoundException(
        'No active Salesforce Developer Org connection. Connect an org first.',
      );
    }

    let accessToken = decryptSecret(
      connection.encryptedAccessToken,
      config.encryptionKey,
    );

    try {
      const result = await run({
        instanceUrl: connection.instanceUrl,
        accessToken,
        apiVersion: config.apiVersion,
        timeoutMs: config.timeoutMs,
      });

      await this.prisma.salesforceConnection.update({
        where: { id: connection.id },
        data: { lastUsedAt: new Date(), lastError: null },
      });

      await this.logAudit({
        userId,
        connectionId: connection.id,
        action,
        status: SalesforceAuditStatus.SUCCESS,
        target,
        durationMs: result.durationMs,
      });

      return result.data;
    } catch (error) {
      if (
        error instanceof UnauthorizedException &&
        error.message === 'SALESFORCE_SESSION_EXPIRED' &&
        connection.encryptedRefreshToken
      ) {
        try {
          const refreshToken = decryptSecret(
            connection.encryptedRefreshToken,
            config.encryptionKey,
          );
          const refreshed = await this.client.refreshAccessToken({
            loginUrl: connection.loginUrl,
            clientId: config.clientId,
            clientSecret: config.clientSecret,
            refreshToken,
            timeoutMs: config.timeoutMs,
          });

          accessToken = refreshed.access_token;
          await this.prisma.salesforceConnection.update({
            where: { id: connection.id },
            data: {
              encryptedAccessToken: encryptSecret(
                accessToken,
                config.encryptionKey,
              ),
              instanceUrl: refreshed.instance_url,
              lastUsedAt: new Date(),
              lastError: null,
            },
          });

          const retryResult = await run({
            instanceUrl: refreshed.instance_url,
            accessToken,
            apiVersion: config.apiVersion,
            timeoutMs: config.timeoutMs,
          });

          await this.logAudit({
            userId,
            connectionId: connection.id,
            action,
            status: SalesforceAuditStatus.SUCCESS,
            target,
            durationMs: retryResult.durationMs,
            metadata: { tokenRefreshed: true },
          });

          return retryResult.data;
        } catch (refreshError) {
          const msg =
            refreshError instanceof Error
              ? refreshError.message
              : 'Token refresh failed';
          await this.prisma.salesforceConnection.update({
            where: { id: connection.id },
            data: {
              status: SalesforceConnectionStatus.ERROR,
              lastError: msg,
            },
          });
          await this.logAudit({
            userId,
            connectionId: connection.id,
            action,
            status: SalesforceAuditStatus.FAILURE,
            target,
            errorMessage: msg,
          });
          throw refreshError;
        }
      }

      const msg =
        error instanceof Error ? error.message : 'Salesforce operation failed';
      await this.logAudit({
        userId,
        connectionId: connection.id,
        action,
        status: SalesforceAuditStatus.FAILURE,
        target,
        errorMessage: msg,
      });
      throw error;
    }
  }

  async getOrgLimits(userId: string): Promise<Record<string, unknown>> {
    return this.executeWithAutoRefresh(
      userId,
      'OP_LIMITS',
      'limits',
      (ctx) =>
        this.client.getJson<Record<string, unknown>>({
          instanceUrl: ctx.instanceUrl,
          path: `/services/data/v${ctx.apiVersion}/limits`,
          accessToken: ctx.accessToken,
          timeoutMs: ctx.timeoutMs,
        }),
    );
  }

  async listSObjects(userId: string): Promise<{
    count: number;
    sobjects: Array<{
      name: string;
      label: string;
      custom: boolean;
      queryable: boolean;
      createable: boolean;
    }>;
  }> {
    const raw = await this.executeWithAutoRefresh(
      userId,
      'OP_SOBJECTS',
      'sobjects',
      (ctx) =>
        this.client.getJson<{
          sobjects?: Array<{
            name: string;
            label: string;
            custom: boolean;
            queryable: boolean;
            createable: boolean;
          }>;
        }>({
          instanceUrl: ctx.instanceUrl,
          path: `/services/data/v${ctx.apiVersion}/sobjects`,
          accessToken: ctx.accessToken,
          timeoutMs: ctx.timeoutMs,
        }),
    );

    const sobjects = (raw.sobjects ?? [])
      .filter((obj) => obj.queryable)
      .map((obj) => ({
        name: obj.name,
        label: obj.label,
        custom: Boolean(obj.custom),
        queryable: Boolean(obj.queryable),
        createable: Boolean(obj.createable),
      }));

    return { count: sobjects.length, sobjects };
  }

  async describeSObject(
    userId: string,
    sobjectName: string,
  ): Promise<{
    name: string;
    label: string;
    custom: boolean;
    fields: Array<{
      name: string;
      label: string;
      type: string;
      nillable: boolean;
      custom: boolean;
    }>;
  }> {
    const safeName = validateSObjectName(sobjectName);
    const raw = await this.executeWithAutoRefresh(
      userId,
      'OP_DESCRIBE',
      safeName,
      (ctx) =>
        this.client.getJson<{
          name: string;
          label: string;
          custom: boolean;
          fields?: Array<{
            name: string;
            label: string;
            type: string;
            nillable: boolean;
            custom: boolean;
          }>;
        }>({
          instanceUrl: ctx.instanceUrl,
          path: `/services/data/v${ctx.apiVersion}/sobjects/${encodeURIComponent(safeName)}/describe`,
          accessToken: ctx.accessToken,
          timeoutMs: ctx.timeoutMs,
        }),
    );

    return {
      name: raw.name,
      label: raw.label,
      custom: Boolean(raw.custom),
      fields: (raw.fields ?? []).map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        nillable: Boolean(f.nillable),
        custom: Boolean(f.custom),
      })),
    };
  }

  async runReadOnlyQuery(
    userId: string,
    rawQuery: string,
  ): Promise<{
    executedQuery: string;
    totalSize: number;
    done: boolean;
    records: Array<Record<string, unknown>>;
  }> {
    let validatedQuery: string;
    try {
      validatedQuery = validateReadOnlySoql(rawQuery);
    } catch (error) {
      await this.logAudit({
        userId,
        action: 'OP_QUERY',
        status: SalesforceAuditStatus.DENIED,
        target: rawQuery.slice(0, 120),
        errorMessage:
          error instanceof BadRequestException
            ? error.message
            : 'Query rejected by read-only validator.',
      });
      throw error;
    }

    const raw = await this.executeWithAutoRefresh(
      userId,
      'OP_QUERY',
      validatedQuery.slice(0, 120),
      (ctx) =>
        this.client.getJson<{
          totalSize: number;
          done: boolean;
          records: Array<Record<string, unknown>>;
        }>({
          instanceUrl: ctx.instanceUrl,
          path: `/services/data/v${ctx.apiVersion}/query?q=${encodeURIComponent(validatedQuery)}`,
          accessToken: ctx.accessToken,
          timeoutMs: ctx.timeoutMs,
        }),
    );

    return {
      executedQuery: validatedQuery,
      totalSize: raw.totalSize ?? 0,
      done: Boolean(raw.done),
      records: raw.records ?? [],
    };
  }

  async listAuditLogs(
    userId: string,
    page = 1,
    limit = 20,
  ): Promise<{
    items: Array<{
      id: string;
      action: string;
      status: SalesforceAuditStatus;
      target: string | null;
      durationMs: number | null;
      errorMessage: string | null;
      createdAt: string;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      this.prisma.salesforceAuditLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
        select: {
          id: true,
          action: true,
          status: true,
          target: true,
          durationMs: true,
          errorMessage: true,
          createdAt: true,
        },
      }),
      this.prisma.salesforceAuditLog.count({ where: { userId } }),
    ]);

    return {
      items: items.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      })),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }
}
