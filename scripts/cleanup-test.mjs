// Removes verification-test rows (idempotent)
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const db = await import('../lib/db.mjs');
for (const f of await db.listFaqs(false)) {
  if (f.question.startsWith('Test FAQ from verification')) await db.deleteFaq(f.id);
}
console.log('FAQs after cleanup:', await db.countTable('faqs'));
await db.closePool();