import { Worker } from '@temporalio/worker';
import * as activities from './activities';

async function run() {
  const taskQueue = process.env.TASK_QUEUE || 'email-cadence';
  console.log('Worker starting, taskQueue=', taskQueue);
  try {
    const worker = await Worker.create({
      workflowsPath: require.resolve('./workflows'),
      activities,
      taskQueue
    });
    await worker.run();
  } catch (err: any) {
    console.error('Worker failed to start (Temporal may be unavailable):', err.message || err);
    console.error('Worker will exit without running. To use Temporal, set up a Temporal server and environment variables.');
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
