import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { getEnv } from '../src/config/env';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Academy Engine & Progress (e2e against PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const runId = Date.now();
  const studentAEmail = `acad-a-${runId}@example.test`;
  const studentBEmail = `acad-b-${runId}@example.test`;
  const password = 'StrongTestPassword123!';
  let tokenA = '';
  let tokenB = '';
  let publicLessonId = '';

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

    const regA = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: studentAEmail, fullName: 'Student A', password })
      .expect(201);
    tokenA = regA.body.accessToken;

    const regB = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: studentBEmail, fullName: 'Student B', password })
      .expect(201);
    tokenB = regB.body.accessToken;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [studentAEmail, studentBEmail] } },
    });
    await app.close();
  });

  it('lists published courses with pagination for guests', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/academy/courses?page=1&limit=10')
      .expect(200);

    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items.length).toBeGreaterThanOrEqual(1);
    expect(res.body.pagination).toMatchObject({ page: 1, limit: 10 });
  });

  it('enforces guest access rules: public sample 200, student-only 401, draft 404', async () => {
    const sample = await request(app.getHttpServer())
      .get('/api/v1/academy/lessons/multi-tenant-architecture-basics')
      .expect(200);
    publicLessonId = sample.body.id;
    expect(sample.body.isPublicSample).toBe(true);
    expect(sample.body.userState).toBeNull();

    // Student-only published lesson blocked for guests
    await request(app.getHttpServer())
      .get('/api/v1/academy/lessons/standard-custom-objects-relationships')
      .expect(401);

    // Draft lesson hidden (404) from guests and students
    await request(app.getHttpServer())
      .get('/api/v1/academy/lessons/draft-trigger-recursion-control')
      .expect(404);
    await request(app.getHttpServer())
      .get('/api/v1/academy/lessons/draft-trigger-recursion-control')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(404);

    // Private student progress API requires auth
    await request(app.getHttpServer()).get('/api/v1/progress/me').expect(401);
  });

  it('allows authenticated students to view student-only lessons and persists isolated progress/bookmarks/notes', async () => {
    // Student A can read student-only published lesson
    await request(app.getHttpServer())
      .get('/api/v1/academy/lessons/standard-custom-objects-relationships')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    // Student A marks sample lesson completed, bookmarks it, saves a private note
    await request(app.getHttpServer())
      .put(`/api/v1/progress/lessons/${publicLessonId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'COMPLETED', lastStep: 3 })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/progress/lessons/${publicLessonId}/bookmark`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(201);

    await request(app.getHttpServer())
      .put(`/api/v1/progress/lessons/${publicLessonId}/note`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ content: 'Private note for Student A' })
      .expect(200);

    const dashA = await request(app.getHttpServer())
      .get('/api/v1/progress/me')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(dashA.body.summary).toMatchObject({
      completedLessons: 1,
      bookmarkCount: 1,
      noteCount: 1,
    });
    expect(dashA.body.notes[0].content).toBe('Private note for Student A');

    // Student B MUST NOT see Student A's private progress/bookmarks/notes
    const dashB = await request(app.getHttpServer())
      .get('/api/v1/progress/me')
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(200);
    expect(dashB.body.summary).toMatchObject({
      completedLessons: 0,
      bookmarkCount: 0,
      noteCount: 0,
    });

    // Cleanup bookmark & note via API
    await request(app.getHttpServer())
      .delete(`/api/v1/progress/lessons/${publicLessonId}/bookmark`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/api/v1/progress/lessons/${publicLessonId}/note`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
  });
});
