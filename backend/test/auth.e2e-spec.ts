import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { getEnv } from '../src/config/env';
import { PrismaService } from '../src/prisma/prisma.service';
import { generateOpaqueToken, hashToken } from '../src/modules/auth/token.utils';

describe('Auth & RBAC (e2e against PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const runId = Date.now();
  const studentEmail = `student-${runId}@example.test`;
  const adminEmail = `admin-${runId}@example.test`;
  const password = 'StrongTestPassword123!';
  const newPassword = 'UpdatedStrongPassword456!';

  beforeAll(async () => {
    getEnv();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [studentEmail, adminEmail] } },
    });
    await app.close();
  });

  it('rejects self-registration that attempts to assign ADMIN role', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: studentEmail,
        fullName: 'Sneaky User',
        password,
        role: 'ADMIN',
      })
      .expect(400);
  });

  it('registers a student, enforces duplicate email 409, and blocks admin API with 403', async () => {
    const reg = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: studentEmail,
        fullName: 'Test Student',
        password,
      })
      .expect(201);

    expect(reg.body.user).toMatchObject({
      email: studentEmail,
      fullName: 'Test Student',
      role: 'STUDENT',
    });
    expect(reg.body.user.passwordHash).toBeUndefined();
    expect(typeof reg.body.accessToken).toBe('string');

    const cookies = reg.headers['set-cookie'];
    expect(Array.isArray(cookies) && cookies.some((c: string) => c.includes('HttpOnly'))).toBe(true);

    // Duplicate email rejected
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: studentEmail, fullName: 'Dup', password })
      .expect(409);

    // Guest blocked from /auth/me and /admin/overview
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    await request(app.getHttpServer()).get('/api/v1/admin/overview').expect(401);

    // Authenticated student can read /auth/me
    const me = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${reg.body.accessToken}`)
      .expect(200);
    expect(me.body.role).toBe('STUDENT');

    // STUDENT MUST receive 403 Forbidden from admin endpoint
    await request(app.getHttpServer())
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${reg.body.accessToken}`)
      .expect(403);
  });

  it('allows ADMIN user to access /api/v1/admin/overview', async () => {
    const reg = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: adminEmail,
        fullName: 'Test Admin',
        password,
      })
      .expect(201);

    // Elevate directly in DB (simulates out-of-band admin seeding)
    await prisma.user.update({
      where: { id: reg.body.user.id },
      data: { role: Role.ADMIN },
    });

    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password })
      .expect(200);

    const overview = await request(app.getHttpServer())
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);

    expect(overview.body.totalUsers).toBeGreaterThanOrEqual(2);
    expect(overview.body.adminCount).toBeGreaterThanOrEqual(1);
  });

  it('rotates refresh tokens and revokes family on reuse', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: studentEmail, password })
      .expect(200);

    const originalCookie = (login.headers['set-cookie'] as unknown as string[])[0];

    // Rotate once
    const refreshed = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [originalCookie])
      .expect(200);
    const rotatedCookie = (refreshed.headers['set-cookie'] as unknown as string[])[0];
    expect(rotatedCookie).not.toBe(originalCookie);

    // Reusing old cookie must fail and revoke family
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [originalCookie])
      .expect(401);

    // Now even the rotated cookie is revoked
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [rotatedCookie])
      .expect(401);
  });

  it('handles password recovery safely and revokes sessions on reset', async () => {
    // Generic response for both existing and unknown emails
    const forgotKnown = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: studentEmail })
      .expect(200);
    const forgotUnknown = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'nobody@example.test' })
      .expect(200);
    expect(forgotKnown.body.message).toBe(forgotUnknown.body.message);

    // Create a known raw reset token directly in DB for deterministic test
    const user = await prisma.user.findUniqueOrThrow({ where: { email: studentEmail } });
    const rawToken = generateOpaqueToken();
    await prisma.passwordResetToken.create({
      data: {
        tokenHash: hashToken(rawToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: rawToken, newPassword })
      .expect(200);

    // Old password rejected, new password accepted
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: studentEmail, password })
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: studentEmail, password: newPassword })
      .expect(200);
  });
});
