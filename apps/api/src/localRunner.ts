function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export type Step = any;

export class LocalRunner {
  steps: Step[];
  currentStepIndex: number = 0;
  stepsVersion: number = 1;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' = 'RUNNING';
  enrollmentId: string;
  private stopped = false;
  private onUpdate: (patch: Partial<any>) => void;

  constructor(enrollmentId: string, steps: Step[], onUpdate: (patch: Partial<any>) => void) {
    this.enrollmentId = enrollmentId;
    this.steps = steps || [];
    this.onUpdate = onUpdate;
    // start running asynchronously
    this.run().catch(err => {
      console.error('LocalRunner error', err);
      this.status = 'FAILED';
      this.onUpdate({ status: this.status });
    });
  }

  async run() {
    this.onUpdate({ stepsVersion: this.stepsVersion, status: this.status, currentStepIndex: this.currentStepIndex });
    while (!this.stopped && this.currentStepIndex < this.steps.length && this.status === 'RUNNING') {
      const step = this.steps[this.currentStepIndex];
      try {
        if (step.type === 'SEND_EMAIL') {
          console.log(`[LocalRunner ${this.enrollmentId}] Mock send email to ${step.to || 'unknown'} subject=${step.subject}`);
          // simulate quick activity
          await sleep(100);
        } else if (step.type === 'WAIT') {
          const seconds = Number(step.seconds) || 0;
          await sleep(seconds * 1000);
        }
        this.currentStepIndex += 1;
        this.onUpdate({ currentStepIndex: this.currentStepIndex });
      } catch (err) {
        console.error('LocalRunner step failed', err);
        this.status = 'FAILED';
        this.onUpdate({ status: this.status });
        break;
      }
    }

    if (this.status === 'RUNNING' && this.currentStepIndex >= this.steps.length) {
      this.status = 'COMPLETED';
      this.onUpdate({ status: this.status });
    }
  }

  updateSteps(newSteps: Step[]) {
    this.steps = newSteps || [];
    this.stepsVersion += 1;
    if (this.steps.length <= this.currentStepIndex) {
      this.status = 'COMPLETED';
    }
    this.onUpdate({ stepsVersion: this.stepsVersion, status: this.status });
  }

  query() {
    return { currentStepIndex: this.currentStepIndex, stepsVersion: this.stepsVersion, status: this.status, steps: this.steps };
  }

  stop() {
    this.stopped = true;
  }
}

export default LocalRunner;
