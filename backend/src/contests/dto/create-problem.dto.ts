import { IsString, IsNotEmpty, IsInt, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProblemDto {
  @ApiProperty({ description: 'Problem title', example: 'Two Sum' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Problem description', example: 'Given an array of integers...' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Problem difficulty', example: 'Easy' })
  @IsString()
  @IsOptional()
  difficulty?: string;

  @ApiProperty({ description: 'Time limit in milliseconds', example: 1000 })
  @IsInt()
  @Min(100)
  @Max(10000)
  @IsOptional()
  timeLimit?: number;

  @ApiProperty({ description: 'Memory limit in MB', example: 128 })
  @IsInt()
  @Min(32)
  @Max(512)
  @IsOptional()
  memoryLimit?: number;
}
