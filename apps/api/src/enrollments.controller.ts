import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { CadenceService } from './cadence.service';
import { startCadenceWorkflow, signalCadenceWorkflow } from './temporal.client';
import { queryWorkflowState } from './temporal.client';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(
    private readonly enrollments: EnrollmentService,
    private readonly cadences: CadenceService
  ) {}

  @Post()
  async create(@Body() body: { cadenceId: string; contactEmail: string }) {
    const cadence = this.cadences.get(body.cadenceId);
    if (!cadence) return { error: 'cadence not found' };

    const enrollment = this.enrollments.create(body.cadenceId, body.contactEmail);
    // Attempt to start a Temporal workflow if configured; otherwise start a local in-process runner
    const taskQueue = process.env.TASK_QUEUE || 'email-cadence';
    try {
      if (process.env.TEMPORAL_CONNECTION) {
        const workflowId = `enrollment-${enrollment.id}`;
        try {
          await startCadenceWorkflow(workflowId, taskQueue, cadence.steps);
          this.enrollments.update(enrollment.id, { workflowId });
          console.log('Started Temporal workflow', workflowId);
        } catch (startErr) {
          const errMsg = startErr instanceof Error ? startErr.message : String(startErr);
          console.error('Failed to start Temporal workflow:', errMsg);
          // fallback to local runner
          const localId = this.enrollments.startLocalWorkflow(enrollment.id, cadence.steps);
          console.log('Started local runner as fallback', localId);
        }
      } else {
        // start in-process runner so the system behaves end-to-end without Temporal
        const localId = this.enrollments.startLocalWorkflow(enrollment.id, cadence.steps);
        console.log('Started local runner', localId);
      }
    } catch (err) {
      console.error('Error handling workflow start', err);
    }

    return enrollment;
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const e = this.enrollments.get(id);
    if (!e) return { error: 'enrollment not found' };

    // If this enrollment has an associated Temporal workflow, try to query its state
    if (e.workflowId && process.env.TEMPORAL_CONNECTION) {
      try {
        const state = await queryWorkflowState(e.workflowId);
        return { ...e, temporalState: state };
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error('Error querying workflow state:', errMsg);
        return { ...e, temporalStateError: String(err) };
      }
    }

    // If local runner exists, include its state
    const localState = this.enrollments.queryLocal(id);
    if (localState) return { ...e, temporalState: null, localState };

    return e;
  }

  @Post(':id/update-cadence')
  updateCadence(@Param('id') id: string, @Body() body: { steps: any[] }) {
    const e = this.enrollments.get(id);
    if (!e) return { error: 'enrollment not found' };

    // In real system we'd signal the Temporal workflow. Here we simulate rules:
    const currentIndex = e.currentStepIndex;
    const newSteps = body.steps || [];

    e.stepsVersion = (e.stepsVersion || 1) + 1;

    if (newSteps.length <= currentIndex) {
      e.status = 'COMPLETED';
    }
    // Attempt to signal Temporal workflow if available; otherwise signal local runner
    (async () => {
      try {
        if (e.workflowId && process.env.TEMPORAL_CONNECTION) {
          await signalCadenceWorkflow(e.workflowId, 'updateCadence', [newSteps]);
          console.log(`Signaled Temporal workflow ${e.workflowId} with updateCadence`);
        } else {
          // signal local runner
          const ok = this.enrollments.signalLocal(id, newSteps);
          if (ok) console.log(`Signaled local runner for enrollment ${id}`);
        }
      } catch (sigErr) {
        const errMsg = sigErr instanceof Error ? sigErr.message : String(sigErr);
        console.error('Error signaling workflow:', errMsg);
      }
    })();

    // store updated stepsVersion and simulate adoption
    this.enrollments.update(id, { stepsVersion: e.stepsVersion, status: e.status });

    console.log(`Enrollment ${id} cadence updated (stepsVersion=${e.stepsVersion})`);
    return { ok: true, stepsVersion: e.stepsVersion };
  }
}
