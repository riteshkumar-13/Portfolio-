import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function runMigrations(): Promise<void> {
  const schemaFile = db.dialect === 'postgres' ? 'schema.sql' : 'sqliteSchema.sql';
  const candidate = path.join(__dirname, schemaFile);
  const schemaPath = fs.existsSync(candidate)
    ? candidate
    : path.resolve(__dirname, '../../src/db', schemaFile);
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await db.execRaw(sql);
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  runMigrations()
    .then(async () => {
      console.log(`[migrate] Applied ${db.dialect} schema successfully.`);
      await db.close();
    })
    .catch(async (err) => {
      console.error('[migrate] Failed:', err);
      await db.close();
      process.exit(1);
    });
}
