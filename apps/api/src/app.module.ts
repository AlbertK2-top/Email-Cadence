import { Module } from '@nestjs/common';
import { CadencesController } from './cadences.controller';
import { EnrollmentsController } from './enrollments.controller';
import { CadenceService } from './cadence.service';
import { EnrollmentService } from './enrollment.service';

@Module({
  controllers: [CadencesController, EnrollmentsController],
  providers: [CadenceService, EnrollmentService]
})
export class AppModule {}
