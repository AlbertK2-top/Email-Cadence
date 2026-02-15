import { Injectable } from '@nestjs/common';
import db from './db';

export type Step = any;
export type Cadence = { id: string; name: string; steps: Step[]; updatedAt?: number };

@Injectable()
export class CadenceService {
  create(cadence: Cadence) {
    const updatedAt = Date.now();
    const stmt = db.prepare('INSERT OR REPLACE INTO cadences (id,name,steps,updatedAt) VALUES (@id,@name,@steps,@updatedAt)');
    stmt.run({ id: cadence.id, name: cadence.name, steps: JSON.stringify(cadence.steps || []), updatedAt });
    return { ...cadence, updatedAt };
  }

  get(id: string) {
    const row = db.prepare('SELECT * FROM cadences WHERE id = ?').get(id) as any;
    if (!row) return null;
    return { id: row.id, name: row.name, steps: JSON.parse(row.steps), updatedAt: row.updatedAt };
  }

  update(id: string, partial: Partial<Cadence>) {
    const existing = this.get(id);
    if (!existing) return null;
    const merged = { ...existing, ...partial, updatedAt: Date.now() };
    const stmt = db.prepare('INSERT OR REPLACE INTO cadences (id,name,steps,updatedAt) VALUES (@id,@name,@steps,@updatedAt)');
    stmt.run({ id: merged.id, name: merged.name, steps: JSON.stringify(merged.steps || []), updatedAt: merged.updatedAt });
    return merged;
  }
}
