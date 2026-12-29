import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { HealthResponseDto } from './health.dto';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthResponseDto> {
    const dbCheck = await this.prisma.pingDatabase();

    return {
      status: dbCheck.connected ? 'ok' : 'degraded',
      service: 'nabha-tech-salesforce-academy-api',
      version: '1.0.0',
      environment: process.env.NODE_ENV ?? 'development',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      database: {
        status: dbCheck.connected ? 'up' : 'down',
        latencyMs: dbCheck.latencyMs,
      },
    };
  }
}
