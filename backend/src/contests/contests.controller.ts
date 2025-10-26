import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ContestsService } from './contests.service';
import { CreateContestDto } from './dto/create-contest.dto';
import { CreateProblemDto } from './dto/create-problem.dto';

@ApiTags('contests')
@Controller('contests')
export class ContestsController {
  constructor(private readonly contestsService: ContestsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new contest' })
  @ApiResponse({ status: 201, description: 'Contest created successfully' })
  async create(@Body() createContestDto: CreateContestDto) {
    return this.contestsService.create(createContestDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all contests' })
  async findAll() {
    return this.contestsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contest by ID with problems' })
  async findOne(@Param('id') id: string) {
    return this.contestsService.findOne(id);
  }

  @Post(':id/problems')
  @ApiOperation({ summary: 'Add a problem to a contest' })
  async addProblem(
    @Param('id') contestId: string,
    @Body() createProblemDto: CreateProblemDto,
  ) {
    return this.contestsService.addProblem(contestId, createProblemDto);
  }

  @Post(':id/join')
  @ApiOperation({ summary: 'Join a contest' })
  async joinContest(
    @Param('id') contestId: string,
    @Body() body: { userId: string },
  ) {
    return this.contestsService.joinContest(body.userId, contestId);
  }

  @Get(':id/leaderboard')
  @ApiOperation({ summary: 'Get contest leaderboard' })
  async getLeaderboard(@Param('id') contestId: string) {
    return this.contestsService.getLeaderboard(contestId);
  }
}
