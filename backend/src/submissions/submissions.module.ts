import { Module } from '@nestjs/common';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';
import { JudgeModule } from '../judge/judge.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [JudgeModule, PrismaModule],
  controllers: [SubmissionsController],
  providers: [SubmissionsService],
  exports: [SubmissionsService],
})
export class SubmissionsModule {}
