import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContestDto } from './dto/create-contest.dto';
import { CreateProblemDto } from './dto/create-problem.dto';

@Injectable()
export class ContestsService {
  constructor(private prisma: PrismaService) {}

  async create(createContestDto: CreateContestDto) {
    return this.prisma.contest.create({
      data: createContestDto,
    });
  }

  async findAll() {
    return this.prisma.contest.findMany({
      include: {
        problems: {
          include: {
            testCases: true,
          },
        },
        _count: {
          select: {
            participations: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.contest.findUnique({
      where: { id },
      include: {
        problems: {
          include: {
            testCases: true,
          },
        },
        participations: {
          include: {
            user: true,
          },
        },
        _count: {
          select: {
            participations: true,
          },
        },
      },
    });
  }

  async addProblem(contestId: string, createProblemDto: CreateProblemDto) {
    return this.prisma.problem.create({
      data: {
        ...createProblemDto,
        contestId,
      },
      include: {
        testCases: true,
      },
    });
  }

  async joinContest(userId: string, contestId: string) {
    return this.prisma.contestParticipation.create({
      data: {
        userId,
        contestId,
      },
      include: {
        user: true,
        contest: true,
      },
    });
  }

  async getLeaderboard(contestId: string) {
    const submissions = await this.prisma.submission.findMany({
      where: {
        contestId,
        status: 'Accepted',
      },
      include: {
        user: true,
        problem: true,
      },
      orderBy: [
        { createdAt: 'asc' },
      ],
    });

    // Calculate scores and rankings
    const userScores = new Map();
    
    submissions.forEach(submission => {
      const userId = submission.userId;
      const problemId = submission.problemId;
      
      if (!userScores.has(userId)) {
        userScores.set(userId, {
          user: submission.user,
          solvedProblems: new Set(),
          totalTime: 0,
          submissionCount: 0,
        });
      }
      
      const userScore = userScores.get(userId);
      if (!userScore.solvedProblems.has(problemId)) {
        userScore.solvedProblems.add(problemId);
        userScore.totalTime += submission.executionTime || 0;
        userScore.submissionCount++;
      }
    });

    // Convert to array and sort
    const leaderboard = Array.from(userScores.values()).map(score => ({
      user: score.user,
      solvedCount: score.solvedProblems.size,
      totalTime: score.totalTime,
      submissionCount: score.submissionCount,
    })).sort((a, b) => {
      if (a.solvedCount !== b.solvedCount) {
        return b.solvedCount - a.solvedCount;
      }
      return a.totalTime - b.totalTime;
    });

    return leaderboard;
  }
}
