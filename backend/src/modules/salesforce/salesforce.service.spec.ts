import * as crypto from 'node:crypto';
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  SalesforceAuditStatus,
  SalesforceConnectionStatus,
} from '@prisma/client';
import { resetEnvCacheForTesting } from '../../config/env';
import type { PrismaService } from '../../prisma/prisma.service';
import type { SalesforceClient } from './salesforce.client';
import { encryptSecret, hashOAuthState } from './salesforce.crypto';
import { SalesforceService } from './salesforce.service';

describe('SalesforceService', () => {
  const encryptionKey = crypto.randomBytes(32);
  const originalEnv = process.env;

  const mockPrisma = {
    salesforceOAuthState: {
      create: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
    },
    salesforceConnection: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
    },
    salesforceAuditLog: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockClient = {
    exchangeAuthorizationCode: jest.fn(),
    refreshAccessToken: jest.fn(),
    fetchUserInfo: jest.fn(),
    revokeToken: jest.fn(),
    getJson: jest.fn(),
  };

  let service: SalesforceService;

  beforeEach(() => {
    jest.clearAllMocks();
    resetEnvCacheForTesting();
    process.env = {
      ...originalEnv,
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/db?schema=public',
      JWT_ACCESS_SECRET: 'a'.repeat(40),
      SF_CLIENT_ID: 'sf-client-id',
      SF_CLIENT_SECRET: 'sf-client-secret',
      SF_REDIRECT_URI:
        'http://localhost:4000/api/v1/integrations/salesforce/callback',
      SF_LOGIN_URL: 'https://login.salesforce.com',
      SF_API_VERSION: '62.0',
      SF_SCOPES: 'api refresh_token openid',
      SF_TOKEN_ENCRYPTION_KEY: encryptionKey.toString('base64'),
      FRONTEND_URL: 'http://localhost:5173',
    };
    service = new SalesforceService(
      mockPrisma as unknown as PrismaService,
      mockClient as unknown as SalesforceClient,
    );
  });

  afterAll(() => {
    process.env = originalEnv;
    resetEnvCacheForTesting();
  });

  it('reports public config without exposing client secret or encryption key', () => {
    const config = service.getPublicConfig();
    expect(config.configured).toBe(true);
    expect(config.apexExecutionSupported).toBe(false);
    expect(config.approvedScopes).toEqual(['api', 'refresh_token', 'openid']);
    expect(JSON.stringify(config)).not.toContain('sf-client-secret');
    expect(JSON.stringify(config)).not.toContain(
      encryptionKey.toString('base64'),
    );
  });

  it('initiates OAuth with PKCE S256 and stores hashed state + encrypted verifier', async () => {
    const result = await service.initiateOAuth('user-1');
    const url = new URL(result.authorizationUrl);

    expect(url.origin).toBe('https://login.salesforce.com');
    expect(url.pathname).toBe('/services/oauth2/authorize');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('code_challenge')).toBeTruthy();

    const rawState = url.searchParams.get('state')!;
    const createCall = mockPrisma.salesforceOAuthState.create.mock.calls[0][0];
    expect(createCall.data.stateHash).toBe(hashOAuthState(rawState));
    expect(createCall.data.encryptedVerifier.startsWith('v1:')).toBe(true);
    expect(mockPrisma.salesforceAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'OAUTH_INITIATED',
          status: SalesforceAuditStatus.SUCCESS,
        }),
      }),
    );
  });

  it('rejects callback with unknown state', async () => {
    mockPrisma.salesforceOAuthState.findUnique.mockResolvedValue(null);
    const result = await service.handleOAuthCallback({
      code: 'abc',
      state: 'unknown-state',
    });
    expect(result.redirectUrl).toContain('status=error');
    expect(result.redirectUrl).toContain('reason=invalid_state');
  });

  it('rejects replayed OAuth state token', async () => {
    mockPrisma.salesforceOAuthState.findUnique.mockResolvedValue({
      id: 'st-1',
      userId: 'user-1',
      consumedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      redirectUri: process.env.SF_REDIRECT_URI,
    });
    const result = await service.handleOAuthCallback({
      code: 'abc',
      state: 'replayed',
    });
    expect(result.redirectUrl).toContain('reason=state_replayed');
    expect(mockPrisma.salesforceAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: SalesforceAuditStatus.DENIED,
        }),
      }),
    );
  });

  it('completes OAuth callback, encrypts tokens at rest, and never leaks them', async () => {
    const encryptedVerifier = encryptSecret('verifier-xyz', encryptionKey);
    mockPrisma.salesforceOAuthState.findUnique.mockResolvedValue({
      id: 'st-2',
      userId: 'user-1',
      encryptedVerifier,
      redirectUri: process.env.SF_REDIRECT_URI,
      scopes: 'api refresh_token openid',
      expiresAt: new Date(Date.now() + 60_000),
      consumedAt: null,
    });
    mockPrisma.salesforceOAuthState.updateMany.mockResolvedValue({ count: 1 });
    mockClient.exchangeAuthorizationCode.mockResolvedValue({
      access_token: 'raw-access-token',
      refresh_token: 'raw-refresh-token',
      instance_url: 'https://dev-ed.my.salesforce.com',
      id: 'https://login.salesforce.com/id/00D/005',
      scope: 'api refresh_token openid',
    });
    mockClient.fetchUserInfo.mockResolvedValue({
      organization_id: '00D000000000001',
      user_id: '005000000000001',
      preferred_username: 'dev@nabha.example',
      name: 'Nabha Dev',
    });
    mockPrisma.salesforceConnection.upsert.mockResolvedValue({
      id: 'conn-1',
      orgId: '00D000000000001',
      instanceUrl: 'https://dev-ed.my.salesforce.com',
      scopes: 'api refresh_token openid',
    });

    const result = await service.handleOAuthCallback({
      code: 'auth-code-123',
      state: 'valid-state',
    });

    expect(result.redirectUrl).toContain('status=connected');
    const upsertArg = mockPrisma.salesforceConnection.upsert.mock.calls[0][0];
    expect(upsertArg.create.encryptedAccessToken).toMatch(/^v1:/);
    expect(upsertArg.create.encryptedAccessToken).not.toContain(
      'raw-access-token',
    );
    expect(upsertArg.create.encryptedRefreshToken).toMatch(/^v1:/);
    expect(upsertArg.create.encryptedRefreshToken).not.toContain(
      'raw-refresh-token',
    );
  });

  it('disconnects org, revokes token remotely, and wipes stored tokens', async () => {
    mockPrisma.salesforceConnection.findUnique.mockResolvedValue({
      id: 'conn-1',
      userId: 'user-1',
      loginUrl: 'https://login.salesforce.com',
      instanceUrl: 'https://dev-ed.my.salesforce.com',
      encryptedAccessToken: encryptSecret('access', encryptionKey),
      encryptedRefreshToken: encryptSecret('refresh', encryptionKey),
      status: SalesforceConnectionStatus.CONNECTED,
    });
    mockClient.revokeToken.mockResolvedValue(true);

    const res = await service.disconnect('user-1');
    expect(res.remoteRevoked).toBe(true);
    expect(mockClient.revokeToken).toHaveBeenCalledWith(
      expect.objectContaining({ token: 'refresh' }),
    );
    expect(mockPrisma.salesforceConnection.update).toHaveBeenCalledWith({
      where: { id: 'conn-1' },
      data: expect.objectContaining({
        encryptedAccessToken: null,
        encryptedRefreshToken: null,
        status: SalesforceConnectionStatus.REVOKED,
      }),
    });
  });

  it('refreshes expired access token automatically and retries SOQL query', async () => {
    mockPrisma.salesforceConnection.findUnique.mockResolvedValue({
      id: 'conn-1',
      userId: 'user-1',
      loginUrl: 'https://login.salesforce.com',
      instanceUrl: 'https://dev-ed.my.salesforce.com',
      encryptedAccessToken: encryptSecret('expired-access', encryptionKey),
      encryptedRefreshToken: encryptSecret('valid-refresh', encryptionKey),
      status: SalesforceConnectionStatus.CONNECTED,
    });
    mockClient.getJson
      .mockRejectedValueOnce(
        new UnauthorizedException('SALESFORCE_SESSION_EXPIRED'),
      )
      .mockResolvedValueOnce({
        data: {
          totalSize: 1,
          done: true,
          records: [{ Id: '0011', Name: 'Acme' }],
        },
        durationMs: 120,
      });
    mockClient.refreshAccessToken.mockResolvedValue({
      access_token: 'fresh-access',
      instance_url: 'https://dev-ed.my.salesforce.com',
      id: 'id',
    });

    const res = await service.runReadOnlyQuery(
      'user-1',
      'SELECT Id, Name FROM Account',
    );
    expect(res.totalSize).toBe(1);
    expect(res.executedQuery).toBe('SELECT Id, Name FROM Account LIMIT 50');
    expect(mockClient.refreshAccessToken).toHaveBeenCalledTimes(1);
  });

  it('rejects DML SOQL queries and logs DENIED audit event', async () => {
    await expect(
      service.runReadOnlyQuery('user-1', 'DELETE FROM Account WHERE Id = "1"'),
    ).rejects.toThrow(BadRequestException);

    expect(mockPrisma.salesforceAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'OP_QUERY',
          status: SalesforceAuditStatus.DENIED,
        }),
      }),
    );
  });

  it('throws NotFoundException when querying without active connection', async () => {
    mockPrisma.salesforceConnection.findUnique.mockResolvedValue(null);
    await expect(service.getOrgLimits('user-1')).rejects.toThrow(
      NotFoundException,
    );
  });
});
