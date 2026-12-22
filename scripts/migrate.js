import { migrate } from '../server/database/migrate.js';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to the authorized database before running migrations.');
try {
  const dryRun = process.argv.includes('--dry-run');
  const applied = await migrate(process.env.DATABASE_URL, { dryRun });
  console.log(applied.length ? (dryRun ? 'Verified and rolled back: ' : 'Applied: ') + applied.join(', ') : 'All migrations already applied.');
} catch (err) {
  console.error(err.code ? 'Migration rolled back. PostgreSQL reported ' + err.code + '.' : err.message);
  process.exitCode = 1;
}
