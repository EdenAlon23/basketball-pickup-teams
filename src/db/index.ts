import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/**
 * Lazy Neon + Drizzle client. Do not call at module top level so `next build` / CI
 * can run without a live DATABASE_URL.
 */
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env.local and add the Neon connection string.');
  }

  return drizzle(neon(databaseUrl), { schema });
}

export type Db = ReturnType<typeof getDb>;
