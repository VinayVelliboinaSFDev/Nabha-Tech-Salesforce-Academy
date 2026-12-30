import * as crypto from 'node:crypto';
import {
  decryptSecret,
  encryptSecret,
  generateOAuthState,
  generatePkcePair,
  hashOAuthState,
  parseEncryptionKey,
} from './salesforce.crypto';

describe('salesforce.crypto', () => {
  const key = crypto.randomBytes(32);

  it('parses base64 and hex 32-byte keys', () => {
    expect(parseEncryptionKey(key.toString('base64'))).toEqual(key);
    expect(parseEncryptionKey(key.toString('hex'))).toEqual(key);
  });

  it('rejects missing or invalid-length encryption keys', () => {
    expect(() => parseEncryptionKey(undefined)).toThrow(/not configured/i);
    expect(() => parseEncryptionKey('too-short')).toThrow(/32-byte/i);
  });

  it('encrypts and decrypts secrets using AES-256-GCM with unique IVs', () => {
    const plaintext = '00Dxx0000000001!AR8AQDummyAccessToken';
    const first = encryptSecret(plaintext, key);
    const second = encryptSecret(plaintext, key);

    expect(first.startsWith('v1:')).toBe(true);
    expect(first).not.toBe(second);
    expect(first).not.toContain(plaintext);

    expect(decryptSecret(first, key)).toBe(plaintext);
    expect(decryptSecret(second, key)).toBe(plaintext);
  });

  it('rejects tampered ciphertext or wrong key', () => {
    const encrypted = encryptSecret('secret-token', key);
    const wrongKey = crypto.randomBytes(32);
    expect(() => decryptSecret(encrypted, wrongKey)).toThrow();

    const parts = encrypted.split(':');
    parts[3] = Buffer.from('tampered').toString('base64url');
    expect(() => decryptSecret(parts.join(':'), key)).toThrow();
  });

  it('generates opaque state and deterministic SHA-256 state hash', () => {
    const state = generateOAuthState();
    expect(state.length).toBeGreaterThanOrEqual(40);
    expect(hashOAuthState(state)).toHaveLength(64);
    expect(hashOAuthState(state)).toBe(hashOAuthState(state));
  });

  it('generates valid S256 PKCE verifier/challenge pair', () => {
    const pair = generatePkcePair();
    expect(pair.codeChallengeMethod).toBe('S256');
    const expected = crypto
      .createHash('sha256')
      .update(pair.codeVerifier)
      .digest('base64url');
    expect(pair.codeChallenge).toBe(expected);
  });
});
