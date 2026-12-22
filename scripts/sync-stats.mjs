// Syncs stat tile values with seed-data (idempotent, matches by label)
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const db = await import('../lib/db.mjs');
const { stats } = await import('../lib/seed-data.mjs');
const wanted = new Map(stats.map(([value, label]) => [label, value]));
for (const row of await db.listStats(false)) {
  if (wanted.has(row.label) && row.value !== wanted.get(row.label)) {
    await db.upsertStat({ ...row, value: wanted.get(row.label) });
    console.log(`updated "${row.label}": "${row.value}" -> "${wanted.get(row.label)}"`);
  }
}
console.log('done');
await db.closePool();