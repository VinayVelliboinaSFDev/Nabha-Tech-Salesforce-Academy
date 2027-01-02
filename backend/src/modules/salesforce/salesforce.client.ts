import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { validateSalesforceUrl } from './salesforce.validators';

export interface SalesforceTokenResponse {
  access_token: string;
  refresh_token?: string;
  instance_url: string;
  id: string;
  scope?: string;
  token_type?: string;
  issued_at?: string;
}

export interface SalesforceUserInfo {
  organization_id: string;
  user_id: string;
  preferred_username?: string;
  name?: string;
  email?: string;
}

export interface SalesforceRestResult<T = unknown> {
  data: T;
  durationMs: number;
}

@Injectable()
export class SalesforceClient {
  private readonly logger = new Logger(SalesforceClient.name);

  private async fetchWithTimeout(
    url: string,
    init: RequestInit,
    timeoutMs: number,
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, {
        ...init,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new GatewayTimeoutException(
          `Salesforce request timed out after ${timeoutMs}ms.`,
        );
      }
      this.logger.warn('Salesforce network request failed');
      throw new BadGatewayException('Unable to reach Salesforce endpoint.');
    } finally {
      clearTimeout(timer);
    }
  }

  async exchangeAuthorizationCode(params: {
    loginUrl: string;
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    code: string;
    codeVerifier: string;
    timeoutMs: number;
  }): Promise<SalesforceTokenResponse> {
    const safeLoginUrl = validateSalesforceUrl(params.loginUrl);
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code: params.code,
      client_id: params.clientId,
      client_secret: params.clientSecret,
      redirect_uri: params.redirectUri,
      code_verifier: params.codeVerifier,
    });

    const response = await this.fetchWithTimeout(
      `${safeLoginUrl}/services/oauth2/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: body.toString(),
      },
      params.timeoutMs,
    );

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      this.logger.warn(
        `Salesforce token exchange failed with status ${response.status}`,
      );
      throw new BadGatewayException(
        this.extractOAuthError(text, 'Salesforce token exchange failed.'),
      );
    }

    const data = (await response.json()) as SalesforceTokenResponse;
    data.instance_url = validateSalesforceUrl(data.instance_url);
    return data;
  }

  async refreshAccessToken(params: {
    loginUrl: string;
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    timeoutMs: number;
  }): Promise<SalesforceTokenResponse> {
    const safeLoginUrl = validateSalesforceUrl(params.loginUrl);
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: params.clientId,
      client_secret: params.clientSecret,
      refresh_token: params.refreshToken,
    });

    const response = await this.fetchWithTimeout(
      `${safeLoginUrl}/services/oauth2/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: body.toString(),
      },
      params.timeoutMs,
    );

    if (!response.ok) {
      throw new UnauthorizedException(
        'Salesforce session expired and could not be refreshed. Please reconnect your org.',
      );
    }

    const data = (await response.json()) as SalesforceTokenResponse;
    data.instance_url = validateSalesforceUrl(data.instance_url);
    return data;
  }

  async fetchUserInfo(params: {
    instanceUrl: string;
    accessToken: string;
    timeoutMs: number;
  }): Promise<SalesforceUserInfo> {
    const safeInstanceUrl = validateSalesforceUrl(params.instanceUrl);
    const response = await this.fetchWithTimeout(
      `${safeInstanceUrl}/services/oauth2/userinfo`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          Accept: 'application/json',
        },
      },
      params.timeoutMs,
    );

    if (!response.ok) {
      throw new BadGatewayException(
        'Failed to fetch Salesforce user identity details.',
      );
    }

    return (await response.json()) as SalesforceUserInfo;
  }

  async revokeToken(params: {
    loginUrl: string;
    token: string;
    timeoutMs: number;
  }): Promise<boolean> {
    const safeLoginUrl = validateSalesforceUrl(params.loginUrl);
    const body = new URLSearchParams({ token: params.token });
    const response = await this.fetchWithTimeout(
      `${safeLoginUrl}/services/oauth2/revoke`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      },
      params.timeoutMs,
    );

    return response.ok;
  }

  async getJson<T = unknown>(params: {
    instanceUrl: string;
    path: string;
    accessToken: string;
    timeoutMs: number;
  }): Promise<SalesforceRestResult<T>> {
    const safeInstanceUrl = validateSalesforceUrl(params.instanceUrl);
    if (!params.path.startsWith('/services/data/')) {
      throw new BadGatewayException('Disallowed Salesforce REST path.');
    }

    const startedAt = Date.now();
    const response = await this.fetchWithTimeout(
      `${safeInstanceUrl}${params.path}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          Accept: 'application/json',
        },
      },
      params.timeoutMs,
    );
    const durationMs = Date.now() - startedAt;

    if (response.status === 401) {
      throw new UnauthorizedException('SALESFORCE_SESSION_EXPIRED');
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new BadGatewayException(
        this.extractRestError(
          text,
          `Salesforce API returned status ${response.status}.`,
        ),
      );
    }

    const data = (await response.json()) as T;
    return { data, durationMs };
  }

  async postJson<T = unknown>(params: {
    instanceUrl: string;
    path: string;
    accessToken: string;
    body: unknown;
    timeoutMs: number;
  }): Promise<SalesforceRestResult<T>> {
    const safeInstanceUrl = validateSalesforceUrl(params.instanceUrl);
    if (!params.path.startsWith('/services/data/')) {
      throw new BadGatewayException('Disallowed Salesforce REST path.');
    }

    const startedAt = Date.now();
    const response = await this.fetchWithTimeout(
      `${safeInstanceUrl}${params.path}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params.body),
      },
      params.timeoutMs,
    );
    const durationMs = Date.now() - startedAt;

    if (response.status === 401) {
      throw new UnauthorizedException('SALESFORCE_SESSION_EXPIRED');
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new BadGatewayException(
        this.extractRestError(
          text,
          `Salesforce API returned status ${response.status}.`,
        ),
      );
    }

    const data = (await response.json()) as T;
    return { data, durationMs };
  }

  async deletePath(params: {
    instanceUrl: string;
    path: string;
    accessToken: string;
    timeoutMs: number;
  }): Promise<void> {
    const safeInstanceUrl = validateSalesforceUrl(params.instanceUrl);
    if (!params.path.startsWith('/services/data/')) {
      return;
    }
    try {
      await this.fetchWithTimeout(
        `${safeInstanceUrl}${params.path}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${params.accessToken}` },
        },
        params.timeoutMs,
      );
    } catch {
      // Best-effort cleanup of temporary Tooling MetadataContainers.
    }
  }

  private extractOAuthError(rawText: string, fallback: string): string {
    try {
      const parsed = JSON.parse(rawText) as { error_description?: string };
      if (parsed.error_description) {
        return parsed.error_description;
      }
    } catch {
      // ignore non-JSON body
    }
    return fallback;
  }

  private extractRestError(rawText: string, fallback: string): string {
    try {
      const parsed = JSON.parse(rawText) as
        | Array<{ message?: string }>
        | { message?: string };
      if (Array.isArray(parsed) && parsed[0]?.message) {
        return parsed[0].message;
      }
      if (!Array.isArray(parsed) && parsed.message) {
        return parsed.message;
      }
    } catch {
      // ignore non-JSON body
    }
    return fallback;
  }
}
