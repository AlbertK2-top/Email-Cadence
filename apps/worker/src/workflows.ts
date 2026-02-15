import { proxyActivities, defineSignal, defineQuery, setHandler, sleep } from '@temporalio/workflow';
import type * as activities from './activities';

const { sendEmailActivity } = proxyActivities<typeof activities>({ startToCloseTimeout: '1 minute' });

type Step = any;

const updateCadenceSignal = defineSignal<[Step[]]>('updateCadence');
const getStateQuery = defineQuery<{ currentStepIndex: number; stepsVersion: number; status: string; steps: Step[] }>('getState');

let steps: Step[] = [];
let currentStepIndex = 0;
let stepsVersion = 1;
let status: 'RUNNING' | 'COMPLETED' | 'FAILED' = 'RUNNING';

setHandler(updateCadenceSignal, (newSteps: Step[]) => {
  // Update rules per Task.md
  steps = newSteps || [];
  stepsVersion += 1;
  if (steps.length <= currentStepIndex) {
    status = 'COMPLETED';
  }
});

setHandler(getStateQuery, () => ({ currentStepIndex, stepsVersion, status, steps }));

export async function cadenceWorkflow(initialSteps: Step[]) {
  steps = initialSteps || [];
  currentStepIndex = 0;
  stepsVersion = 1;
  status = 'RUNNING';

  while (currentStepIndex < steps.length && status === 'RUNNING') {
    const step = steps[currentStepIndex];
    try {
      if (step.type === 'SEND_EMAIL') {
        await sendEmailActivity({ to: step.to || 'unknown@example.com', subject: step.subject, body: step.body });
      } else if (step.type === 'WAIT') {
        const seconds = Number(step.seconds) || 0;
        await sleep(seconds * 1000);
      }
      currentStepIndex += 1;
    } catch (err) {
      console.error('Step failed', err);
      status = 'FAILED';
      break;
    }
  }

  if (status === 'RUNNING') status = 'COMPLETED';
  return { currentStepIndex, stepsVersion, status };
}
