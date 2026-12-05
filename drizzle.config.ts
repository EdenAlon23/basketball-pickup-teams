import { defineConfig } from 'drizzle-kit';

// DATABASE_URL is required only when running drizzle-kit against a live Neon database.
// Generate/migrate locally after copying `.env.example` → `.env.local`.
const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://placeholder:placeholder@localhost:5432/placeholder';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
  strict: true,
  verbose: true,
});
