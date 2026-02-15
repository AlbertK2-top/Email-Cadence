import { Connection, WorkflowClient } from '@temporalio/client';

let cachedClient: WorkflowClient | null = null;

async function getClient(): Promise<WorkflowClient> {
  if (cachedClient) return cachedClient;
  const address = process.env.TEMPORAL_CONNECTION;
  if (!address) throw new Error('Temporal connection not configured');
  const connection = await Connection.connect({ address });
  const namespace = process.env.TEMPORAL_NAMESPACE || 'default';
  cachedClient = new WorkflowClient({ connection, namespace });
  return cachedClient;
}

export async function startCadenceWorkflow(workflowId: string, taskQueue: string, steps: any[]) {
  const client = await getClient();
  // Try to start the workflow by workflow type name 'cadenceWorkflow'.
  // If this fails because the SDK expects a function, the call will throw and
  // the caller should fall back to a local simulation.
  return client.start('cadenceWorkflow', { args: [steps], taskQueue, workflowId });
}

export async function signalCadenceWorkflow(workflowId: string, signalName: string, args?: any[]) {
  const client = await getClient();
  const handle = client.getHandle(workflowId);
  if (args && args.length) return handle.signal(signalName, ...args);
  return handle.signal(signalName);
}

export async function queryWorkflowState(workflowId: string) {
  const client = await getClient();
  const handle = client.getHandle(workflowId);
  try {
    // call the workflow query named 'getState' exported by the workflow
    // The query should return an object with currentStepIndex, stepsVersion, status
    return await handle.query('getState');
  } catch (err) {
    throw err;
  }
}
