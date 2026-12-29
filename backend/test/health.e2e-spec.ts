import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { PrismaService } from '../src/prisma/prisma.service';

describe('HealthController (e2e)', () => {
  let app: INestApplication;

  const mockPrisma = {
    pingDatabase: jest.fn(),
    onModuleInit: jest.fn(),
    onModuleDestroy: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns 200 when PostgreSQL is reachable', async () => {
    mockPrisma.pingDatabase.mockResolvedValue({ connected: true, latencyMs: 2 });

    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      service: 'nabha-tech-salesforce-academy-api',
      version: '1.0.0',
      database: { status: 'up', latencyMs: 2 },
    });
  });

  it('GET /api/v1/health returns 503 when PostgreSQL is unreachable', async () => {
    mockPrisma.pingDatabase.mockResolvedValue({ connected: false, latencyMs: 5 });

    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(503);

    expect(response.body).toMatchObject({
      status: 'degraded',
      database: { status: 'down', latencyMs: 5 },
    });
  });
});
