import * as crypto from 'node:crypto';

const CIPHERTEXT_PREFIX = 'v1';
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH_BYTES = 12;
const KEY_LENGTH_BYTES = 32;

/**
 * Decodes a 32-byte encryption key from base64 (44 chars) or hex (64 chars).
 * Fails loudly if the key is missing or has the wrong length.
 */
export function parseEncryptionKey(rawKey: string | undefined): Buffer {
  if (!rawKey || rawKey.trim().length === 0) {
    throw new Error('SF_TOKEN_ENCRYPTION_KEY is not configured');
  }
  const trimmed = rawKey.trim();

  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, 'hex');
  }

  const decoded = Buffer.from(trimmed, 'base64');
  if (decoded.length === KEY_LENGTH_BYTES) {
    return decoded;
  }

  throw new Error(
    'SF_TOKEN_ENCRYPTION_KEY must be a 32-byte key encoded as base64 or 64-char hex',
  );
}

/**
 * Encrypts sensitive strings (OAuth tokens, PKCE code verifiers) using AES-256-GCM.
 * Format: v1:<iv_base64url>:<authTag_base64url>:<ciphertext_base64url>
 */
export function encryptSecret(plaintext: string, key: Buffer): string {
  if (key.length !== KEY_LENGTH_BYTES) {
    throw new Error('Encryption key must be exactly 32 bytes');
  }
  const iv = crypto.randomBytes(IV_LENGTH_BYTES);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    CIPHERTEXT_PREFIX,
    iv.toString('base64url'),
    authTag.toString('base64url'),
    ciphertext.toString('base64url'),
  ].join(':');
}

/**
 * Decrypts a secret produced by encryptSecret. Verifies GCM auth tag.
 */
export function decryptSecret(encoded: string, key: Buffer): string {
  if (key.length !== KEY_LENGTH_BYTES) {
    throw new Error('Encryption key must be exactly 32 bytes');
  }
  const parts = encoded.split(':');
  if (parts.length !== 4 || parts[0] !== CIPHERTEXT_PREFIX) {
    throw new Error('Invalid encrypted secret format');
  }
  const [, ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64, 'base64url');
  const authTag = Buffer.from(tagB64, 'base64url');
  const ciphertext = Buffer.from(dataB64, 'base64url');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return plaintext.toString('utf8');
}

/**
 * Generates a cryptographically random OAuth state token.
 */
export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString('base64url');
}

/**
 * Hashes an OAuth state token for storage so raw values are never persisted.
 */
export function hashOAuthState(rawState: string): string {
  return crypto.createHash('sha256').update(rawState).digest('hex');
}

/**
 * Generates a PKCE code verifier and S256 code challenge per RFC 7636.
 */
export function generatePkcePair(): {
  codeVerifier: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
} {
  const codeVerifier = crypto.randomBytes(48).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return {
    codeVerifier,
    codeChallenge,
    codeChallengeMethod: 'S256',
  };
}
