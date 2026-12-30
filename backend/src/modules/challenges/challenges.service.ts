import { Injectable, NotFoundException } from '@nestjs/common';
import { InterviewSessionStatus, Prisma, ProgressStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ACHIEVEMENT_CATALOG,
  CODING_CHALLENGES,
  QUIZZES,
  type CodingChallengeDef,
  type QuizDef,
} from './challenges.data';
import type { SubmitCodingChallengeDto, SubmitQuizDto } from './challenges.dto';
import { evaluateCodingSubmission } from './challenges.evaluator';

@Injectable()
export class ChallengesService {
  private readonly quizMap = new Map<string, QuizDef>(
    QUIZZES.map((q) => [q.slug, q]),
  );
  private readonly challengeMap = new Map<string, CodingChallengeDef>(
    CODING_CHALLENGES.map((c) => [c.slug, c]),
  );

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists quizzes WITHOUT correct answers or explanations.
   */
  listQuizzes() {
    return QUIZZES.map((q) => ({
      slug: q.slug,
      title: q.title,
      category: q.category,
      difficulty: q.difficulty,
      passPercent: q.passPercent,
      summary: q.summary,
      questionCount: q.questions.length,
    }));
  }

  /**
   * Returns a quiz for taking. Explicitly omits `correctIndex` and `explanation`.
   */
  getQuizForAttempt(slug: string) {
    const quiz = this.quizMap.get(slug);
    if (!quiz) {
      throw new NotFoundException(`Quiz '${slug}' not found.`);
    }
    return {
      slug: quiz.slug,
      title: quiz.title,
      category: quiz.category,
      difficulty: quiz.difficulty,
      passPercent: quiz.passPercent,
      summary: quiz.summary,
      questions: quiz.questions.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        options: q.options,
      })),
    };
  }

  private async unlockAchievement(userId: string, code: string): Promise<string | null> {
    const meta = ACHIEVEMENT_CATALOG[code];
    if (!meta) return null;
    try {
      await this.prisma.userAchievement.upsert({
        where: { userId_code: { userId, code } },
        create: { userId, code, title: meta.title },
        update: {},
      });
      return code;
    } catch {
      return null;
    }
  }

  async submitQuiz(userId: string, slug: string, dto: SubmitQuizDto) {
    const quiz = this.quizMap.get(slug);
    if (!quiz) {
      throw new NotFoundException(`Quiz '${slug}' not found.`);
    }

    const answerMap = new Map<string, number>();
    for (const ans of dto.answers) {
      answerMap.set(ans.questionId, ans.selectedIndex);
    }

    let score = 0;
    const maxScore = quiz.questions.length;
    const breakdown = quiz.questions.map((q) => {
      const selectedIndex = answerMap.get(q.id) ?? -1;
      const correct = selectedIndex === q.correctIndex;
      if (correct) score += 1;
      return {
        questionId: q.id,
        selectedIndex,
        correct,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });

    const scorePercent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = scorePercent >= quiz.passPercent;

    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        quizSlug: quiz.slug,
        answers: breakdown as unknown as Prisma.InputJsonValue,
        score,
        maxScore,
        scorePercent,
        passed,
      },
    });

    const unlocked: string[] = [];
    const firstQuiz = await this.unlockAchievement(userId, 'first_quiz');
    if (firstQuiz) unlocked.push(firstQuiz);
    if (scorePercent === 100) {
      const ace = await this.unlockAchievement(userId, 'quiz_ace');
      if (ace) unlocked.push(ace);
    }

    return {
      attemptId: attempt.id,
      quizSlug: quiz.slug,
      score,
      maxScore,
      scorePercent,
      passed,
      passPercent: quiz.passPercent,
      breakdown,
      unlockedAchievements: unlocked,
    };
  }

  /**
   * Lists coding challenges WITHOUT hidden test rules or patterns.
   */
  listCodingChallenges() {
    return CODING_CHALLENGES.map((c) => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
      difficulty: c.difficulty,
      summary: c.summary,
      tags: c.tags,
      publicTestCount: c.tests.filter((t) => !t.isHidden).length,
      hiddenTestCount: c.tests.filter((t) => t.isHidden).length,
    }));
  }

  /**
   * Returns a coding challenge for solving.
   * Explicitly strips ALL hidden test cases (only returns `hiddenTestCount`).
   */
  getCodingChallenge(slug: string) {
    const challenge = this.challengeMap.get(slug);
    if (!challenge) {
      throw new NotFoundException(`Coding challenge '${slug}' not found.`);
    }
    const publicTests = challenge.tests
      .filter((t) => !t.isHidden)
      .map((t) => ({
        id: t.id,
        label: t.label,
        expectedDescription: t.expectedDescription ?? '',
      }));

    return {
      slug: challenge.slug,
      title: challenge.title,
      category: challenge.category,
      difficulty: challenge.difficulty,
      summary: challenge.summary,
      prompt: challenge.prompt,
      starterCode: challenge.starterCode,
      tags: challenge.tags,
      publicTests,
      hiddenTestCount: challenge.tests.filter((t) => t.isHidden).length,
    };
  }

  async submitCodingChallenge(
    userId: string,
    slug: string,
    dto: SubmitCodingChallengeDto,
  ) {
    const challenge = this.challengeMap.get(slug);
    if (!challenge) {
      throw new NotFoundException(`Coding challenge '${slug}' not found.`);
    }

    const evaluation = evaluateCodingSubmission(dto.sourceCode, challenge.tests);

    const attempt = await this.prisma.codingAttempt.create({
      data: {
        userId,
        challengeSlug: challenge.slug,
        sourceCode: dto.sourceCode,
        passedCount: evaluation.passedCount,
        totalCount: evaluation.totalCount,
        passedAll: evaluation.passedAll,
        results: evaluation.results as unknown as Prisma.InputJsonValue,
      },
    });

    const unlocked: string[] = [];
    if (evaluation.passedAll) {
      const first = await this.unlockAchievement(userId, 'first_challenge');
      if (first) unlocked.push(first);
      if (challenge.tags.includes('bulkification')) {
        const bulk = await this.unlockAchievement(userId, 'bulk_master');
        if (bulk) unlocked.push(bulk);
      }
    }

    return {
      attemptId: attempt.id,
      challengeSlug: challenge.slug,
      ...evaluation,
      unlockedAchievements: unlocked,
      evaluationMode: 'ISOLATED_STATIC_RULE_EVALUATOR',
    };
  }

  /**
   * Computes Learning Analytics strictly from actual persisted user activity.
   */
  async getMyAnalytics(userId: string) {
    const [
      completedLessons,
      inProgressLessons,
      lessonBookmarks,
      interviewBookmarks,
      completedMockSessions,
      quizAttempts,
      codingAttempts,
    ] = await Promise.all([
      this.prisma.lessonProgress.count({
        where: { userId, status: ProgressStatus.COMPLETED },
      }),
      this.prisma.lessonProgress.count({
        where: { userId, status: ProgressStatus.IN_PROGRESS },
      }),
      this.prisma.bookmark.count({ where: { userId } }),
      this.prisma.interviewBookmark.count({ where: { userId } }),
      this.prisma.mockInterviewSession.findMany({
        where: { userId, status: InterviewSessionStatus.COMPLETED },
        select: { scorePercent: true, completedAt: true },
      }),
      this.prisma.quizAttempt.findMany({
        where: { userId },
        orderBy: { submittedAt: 'desc' },
        select: {
          id: true,
          quizSlug: true,
          score: true,
          maxScore: true,
          scorePercent: true,
          passed: true,
          submittedAt: true,
        },
      }),
      this.prisma.codingAttempt.findMany({
        where: { userId },
        orderBy: { submittedAt: 'desc' },
        select: {
          id: true,
          challengeSlug: true,
          passedCount: true,
          totalCount: true,
          passedAll: true,
          submittedAt: true,
        },
      }),
    ]);

    // Sync cross-feature achievements strictly from real activity.
    if (completedLessons > 0) {
      await this.unlockAchievement(userId, 'lesson_finisher');
    }
    if (completedMockSessions.length > 0) {
      await this.unlockAchievement(userId, 'mock_interview');
    }

    const achievements = await this.prisma.userAchievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' },
      select: { code: true, title: true, unlockedAt: true },
    });

    const avgQuizScore =
      quizAttempts.length > 0
        ? Math.round(
            quizAttempts.reduce((acc, a) => acc + a.scorePercent, 0) /
              quizAttempts.length,
          )
        : null;

    const avgMockScore =
      completedMockSessions.length > 0
        ? Math.round(
            completedMockSessions.reduce(
              (acc, s) => acc + (s.scorePercent ?? 0),
              0,
            ) / completedMockSessions.length,
          )
        : null;

    const uniqueChallengesSolved = new Set(
      codingAttempts.filter((c) => c.passedAll).map((c) => c.challengeSlug),
    ).size;

    const uniqueQuizzesPassed = new Set(
      quizAttempts.filter((q) => q.passed).map((q) => q.quizSlug),
    ).size;

    return {
      derivedFromRealActivity: true,
      summary: {
        completedLessons,
        inProgressLessons,
        bookmarksTotal: lessonBookmarks + interviewBookmarks,
        quizAttemptsCount: quizAttempts.length,
        uniqueQuizzesPassed,
        totalQuizzes: QUIZZES.length,
        avgQuizScorePercent: avgQuizScore,
        codingAttemptsCount: codingAttempts.length,
        uniqueChallengesSolved,
        totalChallenges: CODING_CHALLENGES.length,
        completedMockInterviews: completedMockSessions.length,
        avgMockScorePercent: avgMockScore,
      },
      recentQuizAttempts: quizAttempts.slice(0, 10),
      recentCodingAttempts: codingAttempts.slice(0, 10),
      achievements: achievements.map((a) => ({
        ...a,
        description: ACHIEVEMENT_CATALOG[a.code]?.description ?? '',
      })),
    };
  }
}
