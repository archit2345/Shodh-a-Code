import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';

@ApiTags('submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new submission' })
  @ApiResponse({ status: 201, description: 'Submission created and queued for execution' })
  async create(@Body() createSubmissionDto: CreateSubmissionDto) {
    return this.submissionsService.create(createSubmissionDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get submission by ID' })
  async findOne(@Param('id') id: string) {
    return this.submissionsService.findOne(id);
  }

  @Get()
  @ApiOperation({ summary: 'Get submissions with filters' })
  async findAll(
    @Query('contestId') contestId?: string,
    @Query('userId') userId?: string,
  ) {
    if (contestId) {
      return this.submissionsService.findByContest(contestId);
    }
    if (userId) {
      return this.submissionsService.findByUser(userId);
    }
    return [];
  }
}
