import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config();

const connectionString =
  process.env.DATABASE_URL ||
  (process.env.APP_DATABASE_MODE === 'supabase' && process.env.SUPABASE_DIRECT_URL
    ? process.env.SUPABASE_DIRECT_URL
    : process.env.LOCAL_DATABASE_URL ||
      'postgresql://bricky:bricky_dev_password@localhost:5432/bricky_db');

export default defineConfig({
  schema: './src/lib/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: connectionString,
  },
  verbose: true,
  strict: false,
});
