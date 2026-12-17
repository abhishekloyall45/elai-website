// Removes verification-test rows (idempotent)
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const db = await import('../lib/db.mjs');
for (const f of db.listFaqs(false)) {
  if (f.question.startsWith('Test FAQ from verification')) db.deleteFaq(f.id);
}
console.log('FAQs after cleanup:', db.countTable('faqs'));