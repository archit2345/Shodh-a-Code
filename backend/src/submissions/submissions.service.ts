import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';

@Injectable()
export class SubmissionsService {
  constructor(
    private prisma: PrismaService,
    private judgeService: JudgeService,
  ) {}

  async create(createSubmissionDto: CreateSubmissionDto) {
    // Get problem details with test cases
    const problem = await this.prisma.problem.findUnique({
      where: { id: createSubmissionDto.problemId },
      include: { testCases: true },
    });

    if (!problem) {
      throw new Error('Problem not found');
    }

    // Create submission record
    const submission = await this.prisma.submission.create({
      data: {
        ...createSubmissionDto,
        status: 'Pending',
      },
      include: {
        user: true,
        problem: true,
        contest: true,
      },
    });

    // Execute code asynchronously
    this.executeSubmission(submission.id, createSubmissionDto.code, createSubmissionDto.language, problem);

    return submission;
  }

  async findOne(id: string) {
    return this.prisma.submission.findUnique({
      where: { id },
      include: {
        user: true,
        problem: true,
        contest: true,
      },
    });
  }

  async findByContest(contestId: string) {
    return this.prisma.submission.findMany({
      where: { contestId },
      include: {
        user: true,
        problem: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.submission.findMany({
      where: { userId },
      include: {
        problem: true,
        contest: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  private async executeSubmission(
    submissionId: string,
    code: string,
    language: string,
    problem: any,
  ) {
    try {
      // Prepare test cases
      const testCases = problem.testCases.map(tc => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
      }));

      // Execute code
      const result = await this.judgeService.executeCode(
        code,
        language as 'python' | 'javascript' | 'cpp',
        testCases,
        problem.timeLimit,
        problem.memoryLimit,
      );

      // Update submission with result
      await this.prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: result.status,
          executionTime: result.executionTime,
          memoryUsed: result.memoryUsed,
        },
      });

    } catch (error) {
      // Update submission with error
      await this.prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: 'Runtime Error',
          executionTime: 0,
          memoryUsed: 0,
        },
      });
    }
  }
}
