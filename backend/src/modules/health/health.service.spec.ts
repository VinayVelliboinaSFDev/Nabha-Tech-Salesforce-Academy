import { HealthService } from './health.service';
import type { PrismaService } from '../../prisma/prisma.service';

describe('HealthService', () => {
  it('returns ok when database ping succeeds', async () => {
    const mockPrisma = {
      pingDatabase: jest.fn().mockResolvedValue({ connected: true, latencyMs: 3 }),
    } as unknown as PrismaService;

    const service = new HealthService(mockPrisma);
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('nabha-tech-salesforce-academy-api');
    expect(result.version).toBe('1.0.0');
    expect(result.database).toEqual({ status: 'up', latencyMs: 3 });
    expect(typeof result.timestamp).toBe('string');
    expect(typeof result.uptimeSeconds).toBe('number');
  });

  it('returns degraded when database ping fails', async () => {
    const mockPrisma = {
      pingDatabase: jest.fn().mockResolvedValue({ connected: false, latencyMs: 12 }),
    } as unknown as PrismaService;

    const service = new HealthService(mockPrisma);
    const result = await service.check();

    expect(result.status).toBe('degraded');
    expect(result.database).toEqual({ status: 'down', latencyMs: 12 });
  });
});
