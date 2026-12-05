/**
 * Apply scripts/seed-demo.sql against DATABASE_URL (Neon pooled string).
 * Usage: DATABASE_URL=... npm run db:seed
 *
 * Strips SQL line comments, skips BEGIN/COMMIT (Neon HTTP runs each statement
 * independently; use the SQL Editor if you need an interactive transaction).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('DATABASE_URL is required. Copy .env.example → .env.local and set the Neon string.');
  process.exit(1);
}

const root = dirname(fileURLToPath(import.meta.url));
const sqlText = readFileSync(join(root, 'seed-demo.sql'), 'utf8');

/** Strip SQL line comments and split into statements on semicolons. */
function statementsFrom(sql) {
  const withoutLineComments = sql
    .split('\n')
    .map((line) => {
      const idx = line.indexOf('--');
      return idx === -1 ? line : line.slice(0, idx);
    })
    .join('\n');

  return withoutLineComments
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .filter((part) => !/^(BEGIN|COMMIT|ROLLBACK)\b/i.test(part));
}

const sql = neon(databaseUrl);
const statements = statementsFrom(sqlText);

for (const statement of statements) {
  await sql.query(statement, []);
}

console.log(`Seeded demo data (${String(statements.length)} statements).`);
