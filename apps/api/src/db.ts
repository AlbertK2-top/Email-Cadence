import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.resolve(process.cwd(), 'data.sqlite');
const needInit = !fs.existsSync(dbPath);
const db = new Database(dbPath);

if (needInit) {
  db.exec(`
    CREATE TABLE cadences (
      id TEXT PRIMARY KEY,
      name TEXT,
      steps TEXT,
      updatedAt INTEGER
    );

    CREATE TABLE enrollments (
      id TEXT PRIMARY KEY,
      cadenceId TEXT,
      contactEmail TEXT,
      status TEXT,
      currentStepIndex INTEGER,
      stepsVersion INTEGER,
      workflowId TEXT
    );
  `);
}

export default db;
