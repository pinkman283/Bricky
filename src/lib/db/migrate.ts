import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { DatabaseFactory } from './factory';
import * as dotenv from 'dotenv';
dotenv.config({ quiet: true });

async function runMigrations() {
  console.log('🔄 Checking database connection and applying migrations...');
  const provider = DatabaseFactory.getProvider();
  console.log(`📌 Target Provider: ${provider}`);
  console.log(`🔒 Target: ${DatabaseFactory.getSafeIdentifier(DatabaseFactory.getConnectionString(provider))}`);

  const db = DatabaseFactory.getDatabase();
  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('✅ Migrations applied successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await DatabaseFactory.close();
  }
}

if (require.main === module) {
  runMigrations();
}

export { runMigrations };
