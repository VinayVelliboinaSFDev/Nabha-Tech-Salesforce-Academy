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
import { SalesforceGuestSessionStore } from './salesforce-guest-session.store';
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
    postJson: jest.fn(),
    deletePath: jest.fn(),
  };

  let service: SalesforceService;
  let guestStore: SalesforceGuestSessionStore;

  beforeEach(() => {
    jest.clearAllMocks();
    resetEnvCacheForTesting();
    guestStore = new SalesforceGuestSessionStore();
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
      guestStore,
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

  it('supports Workbench-style guest OAuth with Sandbox login host and encrypted server session', async () => {
    const start = service.initiateGuestOAuth('sandbox');
    const authUrl = new URL(start.authorizationUrl);
    expect(authUrl.origin).toBe('https://test.salesforce.com');
    expect(authUrl.searchParams.get('code_challenge_method')).toBe('S256');
    const state = authUrl.searchParams.get('state')!;

    mockPrisma.salesforceOAuthState.findUnique.mockResolvedValue(null);
    mockClient.exchangeAuthorizationCode.mockResolvedValue({
      access_token: 'guest-access-secret',
      refresh_token: 'guest-refresh-secret',
      instance_url: 'https://cs1.my.salesforce.com',
      id: 'https://test.salesforce.com/id/00D/005',
      scope: 'api refresh_token openid',
    });
    mockClient.fetchUserInfo.mockResolvedValue({
      organization_id: '00D000000000999',
      user_id: '005000000000999',
      preferred_username: 'sandbox@nabha.example',
      name: 'Sandbox Tester',
    });

    const callbackRes = await service.handleOAuthCallback({
      code: 'guest-code-123',
      state,
    });
    expect(callbackRes.redirectUrl).toContain('status=connected');
    expect(callbackRes.redirectUrl).toContain('mode=guest');
    expect(callbackRes.guestSessionCookie?.token).toBeTruthy();

    const rawCookie = callbackRes.guestSessionCookie!.token;
    const status = service.getGuestStatus(rawCookie);
    expect(status.connected).toBe(true);
    expect(status.mode).toBe('guest');
    expect(JSON.stringify(status)).not.toContain('guest-access-secret');
    expect(JSON.stringify(status)).not.toContain('guest-refresh-secret');

    mockClient.getJson.mockResolvedValueOnce({
      data: { totalSize: 1, done: true, records: [{ Id: '001X' }] },
      durationMs: 45,
    });
    const qRes = await service.runGuestReadOnlyQuery(
      rawCookie,
      'SELECT Id FROM Account',
    );
    expect(qRes.executedQuery).toBe('SELECT Id FROM Account LIMIT 50');

    // Rejects DML in guest mode too
    await expect(
      service.runGuestReadOnlyQuery(rawCookie, 'DELETE FROM Account'),
    ).rejects.toThrow(BadRequestException);

    // Revokes remotely and clears session on disconnect
    mockClient.revokeToken.mockResolvedValueOnce(true);
    const disc = await service.disconnectGuest(rawCookie);
    expect(disc.remoteRevoked).toBe(true);
    expect(service.getGuestStatus(rawCookie).connected).toBe(false);
  });

  it('lists, fetches, executes anonymous, and deploys Apex classes via Tooling API', async () => {
    const { rawToken } = guestStore.createSession({
      orgId: '00D000000000999',
      sfUserId: '005000000000999',
      sfUsername: 'dev@nabha.example',
      displayName: 'Dev User',
      instanceUrl: 'https://dev-ed.my.salesforce.com',
      loginUrl: 'https://login.salesforce.com',
      scopes: 'api refresh_token openid',
      encryptedAccessToken: encryptSecret('access-tok', encryptionKey),
      encryptedRefreshToken: encryptSecret('refresh-tok', encryptionKey),
    });

    // 1. List custom Apex classes
    mockClient.getJson.mockResolvedValueOnce({
      data: {
        totalSize: 1,
        records: [
          {
            Id: '01p000000000001AAA',
            Name: 'HelloService',
            ApiVersion: 62,
            Status: 'Active',
            LengthWithoutComments: 120,
            LastModifiedDate: '2026-12-30T10:00:00.000Z',
          },
        ],
      },
      durationMs: 35,
    });
    const listRes = await service.listGuestApexClasses(rawToken);
    expect(listRes.count).toBe(1);
    expect(listRes.classes[0].name).toBe('HelloService');

    // 2. Execute anonymous Apex
    mockClient.getJson.mockResolvedValueOnce({
      data: {
        compiled: true,
        compileProblem: null,
        success: true,
        line: -1,
        column: -1,
        exceptionMessage: null,
        exceptionStackTrace: null,
      },
      durationMs: 90,
    });
    const execRes = await service.executeGuestAnonymousApex(
      rawToken,
      "System.debug('ok');",
    );
    expect(execRes.compiled).toBe(true);
    expect(execRes.executedIn).toBe('live-salesforce-org');

    // 3. Create new Apex class
    mockClient.postJson.mockResolvedValueOnce({
      data: { id: '01p000000000002AAA', success: true, errors: [] },
      durationMs: 110,
    });
    const createRes = await service.deployGuestApexClass(rawToken, {
      name: 'NewDemoClass',
      body: 'public with sharing class NewDemoClass {}',
    });
    expect(createRes.mode).toBe('created');
    expect(createRes.success).toBe(true);

    // 4. Update existing Apex class via MetadataContainer & clean up container
    mockClient.postJson
      .mockResolvedValueOnce({ data: { id: '1dc000000000001AAA' }, durationMs: 20 })
      .mockResolvedValueOnce({ data: { id: '400000000000001AAA' }, durationMs: 20 })
      .mockResolvedValueOnce({ data: { id: '1dr000000000001AAA' }, durationMs: 20 });
    mockClient.getJson.mockResolvedValueOnce({
      data: { State: 'Completed' },
      durationMs: 25,
    });
    mockClient.deletePath.mockResolvedValueOnce(undefined);

    const updateRes = await service.deployGuestApexClass(rawToken, {
      classId: '01p000000000001AAA',
      name: 'HelloService',
      body: 'public with sharing class HelloService { public static void run() {} }',
    });
    expect(updateRes.mode).toBe('updated');
    expect(updateRes.success).toBe(true);
    expect(mockClient.deletePath).toHaveBeenCalledTimes(1);

    // 5. Rejects invalid Apex class name
    await expect(
      service.deployGuestApexClass(rawToken, {
        name: '123-bad-name!',
        body: 'public class Bad {}',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
