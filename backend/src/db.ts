import pg from 'pg';

const url = process.env.DATABASE_URL;

export const pool = url ? new pg.Pool({ connectionString: url, max: 5 }) : null;