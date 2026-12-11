import pg from 'pg';

/** Minimal query interface so routes can be tested without a real database. */
export type Db = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: any[] }>;
};

const url = process.env.DATABASE_URL;

export const pool: pg.Pool | null = url ? new pg.Pool({ connectionString: url, max: 5 }) : null;