import * as crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';

export const SALESFORCE_GUEST_COOKIE_NAME = 'nabha_sf_session';
export const GUEST_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_GUEST_STATES = 1000;
const MAX_GUEST_SESSIONS = 500;

export interface GuestOAuthStateRecord {
  encryptedVerifier: string;
  loginUrl: string;
  redirectUri: string;
  scopes: string;
  expiresAt: number;
  consumed: boolean;
}

export interface GuestSalesforceSession {
  id: string;
  orgId: string;
  sfUserId: string;
  sfUsername: string;
  displayName: string;
  instanceUrl: string;
  loginUrl: string;
  scopes: string;
  encryptedAccessToken: string;
  encryptedRefreshToken: string | null;
  connectedAt: Date;
  lastUsedAt: Date | null;
  expiresAt: Date;
}

export function hashGuestSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken, 'utf8').digest('hex');
}

export function generateGuestSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

/**
 * Ephemeral, bounded, server-side store for Workbench-style direct Salesforce
 * sessions (no Nabha Tech account required).
 *
 * Security invariants:
 * - Only SHA-256 hashes of raw cookie tokens and OAuth states are stored as keys.
 * - OAuth access/refresh tokens and PKCE verifiers are stored AES-256-GCM encrypted.
 * - Zero Salesforce tokens are ever transmitted to the browser.
 * - Sessions expire automatically after 2 hours or on explicit disconnect.
 */
@Injectable()
export class SalesforceGuestSessionStore {
  private readonly states = new Map<string, GuestOAuthStateRecord>();
  private readonly sessions = new Map<string, GuestSalesforceSession>();

  private pruneExpired(now = Date.now()): void {
    for (const [key, state] of this.states.entries()) {
      if (state.expiresAt <= now || state.consumed) {
        this.states.delete(key);
      }
    }
    for (const [key, session] of this.sessions.entries()) {
      if (session.expiresAt.getTime() <= now) {
        this.sessions.delete(key);
      }
    }
  }

  saveState(stateHash: string, record: Omit<GuestOAuthStateRecord, 'consumed'>): void {
    this.pruneExpired();
    if (this.states.size >= MAX_GUEST_STATES) {
      const oldestKey = this.states.keys().next().value;
      if (oldestKey) this.states.delete(oldestKey);
    }
    this.states.set(stateHash, { ...record, consumed: false });
  }

  consumeState(stateHash: string):
    | { status: 'missing' }
    | { status: 'replayed' }
    | { status: 'expired' }
    | { status: 'ok'; record: GuestOAuthStateRecord } {
    const existing = this.states.get(stateHash);
    if (!existing) {
      return { status: 'missing' };
    }
    if (existing.consumed) {
      return { status: 'replayed' };
    }
    if (existing.expiresAt <= Date.now()) {
      this.states.delete(stateHash);
      return { status: 'expired' };
    }
    existing.consumed = true;
    this.states.delete(stateHash);
    return { status: 'ok', record: existing };
  }

  createSession(
    data: Omit<GuestSalesforceSession, 'id' | 'connectedAt' | 'lastUsedAt' | 'expiresAt'>,
  ): { rawToken: string; session: GuestSalesforceSession } {
    this.pruneExpired();
    if (this.sessions.size >= MAX_GUEST_SESSIONS) {
      const oldestKey = this.sessions.keys().next().value;
      if (oldestKey) this.sessions.delete(oldestKey);
    }

    const rawToken = generateGuestSessionToken();
    const sessionHash = hashGuestSessionToken(rawToken);
    const now = new Date();
    const session: GuestSalesforceSession = {
      ...data,
      id: crypto.randomUUID(),
      connectedAt: now,
      lastUsedAt: now,
      expiresAt: new Date(now.getTime() + GUEST_SESSION_TTL_MS),
    };
    this.sessions.set(sessionHash, session);
    return { rawToken, session };
  }

  getSession(rawToken?: string | null): GuestSalesforceSession | null {
    if (!rawToken) return null;
    this.pruneExpired();
    const sessionHash = hashGuestSessionToken(rawToken);
    const session = this.sessions.get(sessionHash);
    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      this.sessions.delete(sessionHash);
      return null;
    }
    return session;
  }

  updateSession(
    rawToken: string,
    patch: Partial<
      Pick<
        GuestSalesforceSession,
        'encryptedAccessToken' | 'instanceUrl' | 'lastUsedAt'
      >
    >,
  ): void {
    const session = this.getSession(rawToken);
    if (!session) return;
    Object.assign(session, patch);
  }

  deleteSession(rawToken?: string | null): GuestSalesforceSession | null {
    if (!rawToken) return null;
    const sessionHash = hashGuestSessionToken(rawToken);
    const existing = this.sessions.get(sessionHash) ?? null;
    this.sessions.delete(sessionHash);
    return existing;
  }

  clearAllForTesting(): void {
    this.states.clear();
    this.sessions.clear();
  }
}
