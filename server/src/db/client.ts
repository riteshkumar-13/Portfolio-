import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { Pool } from 'pg';
import { env } from '../config/env.js';

const require = createRequire(import.meta.url);
type ParamValue = string | number | boolean | null;

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

class UnifiedDatabase {
  private pgPool: Pool | null = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private sqliteDb: any = null;
  public readonly dialect: 'postgres' | 'sqlite';

  constructor() {
    this.dialect = env.databaseUrl ? 'postgres' : 'sqlite';
  }

  async init(): Promise<void> {
    if (this.dialect === 'postgres') {
      if (!this.pgPool) {
        this.pgPool = new Pool({
          connectionString: env.databaseUrl,
          ssl: env.databaseUrl.includes('localhost')
            ? false
            : { rejectUnauthorized: false },
        });
      }
      return;
    }

    if (!this.sqliteDb) {
      const dir = path.dirname(env.sqlitePath);
      fs.mkdirSync(dir, { recursive: true });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { DatabaseSync } = require('node:sqlite') as any;
      this.sqliteDb = new DatabaseSync(env.sqlitePath);
      this.sqliteDb.exec('PRAGMA foreign_keys = ON;');
    }
  }

  async execRaw(sql: string): Promise<void> {
    await this.init();
    if (this.dialect === 'postgres') {
      await this.pgPool!.query(sql);
    } else {
      this.sqliteDb.exec(sql);
    }
  }

  async query<T = Record<string, unknown>>(
    sql: string,
    params: ParamValue[] = []
  ): Promise<QueryResult<T>> {
    await this.init();

    if (this.dialect === 'postgres') {
      const res = await this.pgPool!.query(sql, params);
      return {
        rows: res.rows as T[],
        rowCount: res.rowCount ?? res.rows.length,
      };
    }

    const orderedParams: (string | number | null)[] = [];
    const sqliteSql = sql.replace(/\$(\d+)/g, (_match, indexStr) => {
      const idx = Number(indexStr) - 1;
      const val = params[idx];
      if (typeof val === 'boolean') {
        orderedParams.push(val ? 1 : 0);
      } else {
        orderedParams.push(val ?? null);
      }
      return '?';
    });

    const trimmed = sqliteSql.trim().toUpperCase();
    const returnsRows =
      trimmed.startsWith('SELECT') ||
      trimmed.startsWith('WITH') ||
      /\bRETURNING\b/i.test(sqliteSql);

    const stmt = this.sqliteDb.prepare(sqliteSql);
    if (returnsRows) {
      const rows = stmt.all(...orderedParams) as T[];
      return { rows, rowCount: rows.length };
    }

    const info = stmt.run(...orderedParams);
    return { rows: [], rowCount: Number(info.changes ?? 0) };
  }

  async close(): Promise<void> {
    if (this.pgPool) {
      await this.pgPool.end();
      this.pgPool = null;
    }
    if (this.sqliteDb) {
      this.sqliteDb.close();
      this.sqliteDb = null;
    }
  }
}

export const db = new UnifiedDatabase();

export function parseJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function toBool(val: unknown): boolean {
  return val === true || val === 1 || val === '1' || val === 'true';
}
