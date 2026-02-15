import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import LocalRunner from './localRunner';
import db from './db';

export type Enrollment = {
  id: string;
  cadenceId: string;
  contactEmail: string;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED';
  currentStepIndex: number;
  stepsVersion: number;
  workflowId?: string;
};

@Injectable()
export class EnrollmentService {
  private runners: Record<string, LocalRunner> = {};

  create(cadenceId: string, contactEmail: string) {
    const id = uuid();
    const enrollment: Enrollment = {
      id,
      cadenceId,
      contactEmail,
      status: 'RUNNING',
      currentStepIndex: 0,
      stepsVersion: 1
    };
    const stmt = db.prepare('INSERT INTO enrollments (id,cadenceId,contactEmail,status,currentStepIndex,stepsVersion) VALUES (@id,@cadenceId,@contactEmail,@status,@currentStepIndex,@stepsVersion)');
    stmt.run({ id: enrollment.id, cadenceId: enrollment.cadenceId, contactEmail: enrollment.contactEmail, status: enrollment.status, currentStepIndex: enrollment.currentStepIndex, stepsVersion: enrollment.stepsVersion });
    return enrollment;
  }

  get(id: string) {
    const row = db.prepare('SELECT * FROM enrollments WHERE id = ?').get(id) as any;
    if (!row) return null;
    return { id: row.id, cadenceId: row.cadenceId, contactEmail: row.contactEmail, status: row.status, currentStepIndex: row.currentStepIndex, stepsVersion: row.stepsVersion, workflowId: row.workflowId } as Enrollment;
  }

  update(id: string, patch: Partial<Enrollment>) {
    const existing = this.get(id);
    if (!existing) return null;
    const merged = { ...existing, ...patch } as Enrollment;
    const stmt = db.prepare('UPDATE enrollments SET cadenceId=@cadenceId,contactEmail=@contactEmail,status=@status,currentStepIndex=@currentStepIndex,stepsVersion=@stepsVersion,workflowId=@workflowId WHERE id=@id');
    stmt.run({ id: merged.id, cadenceId: merged.cadenceId, contactEmail: merged.contactEmail, status: merged.status, currentStepIndex: merged.currentStepIndex, stepsVersion: merged.stepsVersion, workflowId: merged.workflowId });
    return merged;
  }

  // Start a local in-process workflow runner for this enrollment (used when Temporal isn't configured)
  startLocalWorkflow(enrollmentId: string, steps: any[]) {
    if (this.runners[enrollmentId]) return;
    const onUpdate = (patch: Partial<Enrollment>) => {
      this.update(enrollmentId, patch as Partial<Enrollment>);
    };
    const runner = new LocalRunner(enrollmentId, steps, onUpdate);
    this.runners[enrollmentId] = runner;
    // store a pseudo-workflowId
    const workflowId = `local-${enrollmentId}`;
    this.update(enrollmentId, { workflowId });
    return workflowId;
  }

  signalLocal(enrollmentId: string, steps: any[]) {
    const runner = this.runners[enrollmentId];
    if (!runner) return false;
    runner.updateSteps(steps || []);
    return true;
  }

  queryLocal(enrollmentId: string) {
    const runner = this.runners[enrollmentId];
    if (!runner) return null;
    return runner.query();
  }
}
