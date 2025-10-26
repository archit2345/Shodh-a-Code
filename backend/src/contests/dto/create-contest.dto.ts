import { IsString, IsNotEmpty, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateContestDto {
  @ApiProperty({ description: 'Contest title', example: 'Weekly Coding Challenge' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Contest description', example: 'A weekly coding challenge for all skill levels' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Contest start time', example: '2024-01-01T10:00:00Z' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ description: 'Contest end time', example: '2024-01-01T18:00:00Z' })
  @IsDateString()
  endTime: string;
}
