import { IsString, IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSubmissionDto {
  @ApiProperty({ description: 'User ID', example: 'uuid-string' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'Contest ID', example: 'uuid-string' })
  @IsUUID()
  contestId: string;

  @ApiProperty({ description: 'Problem ID', example: 'uuid-string' })
  @IsUUID()
  problemId: string;

  @ApiProperty({ description: 'Source code', example: 'print("Hello World")' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ description: 'Programming language', example: 'python' })
  @IsString()
  @IsNotEmpty()
  language: string;
}
