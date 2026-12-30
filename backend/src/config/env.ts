import * as path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

// Load workspace root .env first, then allow backend/.env to override.
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  ENABLE_SWAGGER: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => val === 'true'),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine(
      (val) => val.startsWith('postgresql://') || val.startsWith('postgres://'),
      'DATABASE_URL must be a PostgreSQL connection string',
    ),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters long'),
  JWT_ACCESS_TTL: z.string().min(2).default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().min(5).max(120).default(30),
  AUTH_COOKIE_NAME: z.string().min(1).default('nabha_refresh_token'),
  // Optional Salesforce Developer Org OAuth integration (V1.8)
  SF_CLIENT_ID: z.string().optional(),
  SF_CLIENT_SECRET: z.string().optional(),
  SF_REDIRECT_URI: z.string().url().optional(),
  SF_LOGIN_URL: z.string().url().default('https://login.salesforce.com'),
  SF_API_VERSION: z
    .string()
    .regex(/^\d+\.\d+$/, 'SF_API_VERSION must look like 62.0')
    .default('62.0'),
  SF_SCOPES: z.string().default('api refresh_token openid'),
  SF_TOKEN_ENCRYPTION_KEY: z.string().optional(),
  SF_OAUTH_STATE_TTL_MINUTES: z.coerce.number().int().min(2).max(30).default(10),
  SF_HTTP_TIMEOUT_MS: z.coerce.number().int().min(1000).max(30000).default(10000),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  // Optional AI Learning Assistant provider config (V2.2)
  AI_PROVIDER: z.enum(['grounded-local', 'openai-compatible']).default('grounded-local'),
  AI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().url().default('https://api.openai.com/v1'),
  AI_MODEL: z.string().default('gpt-4o-mini'),
  AI_DAILY_QUOTA: z.coerce.number().int().min(1).max(500).default(30),
  AI_HTTP_TIMEOUT_MS: z.coerce.number().int().min(2000).max(30000).default(15000),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function resetEnvCacheForTesting(): void {
  cachedEnv = null;
}
