// Static checks for the artifact pages: a <title>, balanced script tags, and every inline script compiles.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'artifacts');
let failed = 0;
for (const f of readdirSync(dir).filter((n) => n.endsWith('.html')).sort()) {
  const src = readFileSync(join(dir, f), 'utf8');
  const problems = [];
  if (!/<title>[^<]{2,}<\/title>/.test(src)) problems.push('no <title>');
  const opens = (src.match(/<script[\s>]/g) || []).length, closes = (src.match(/<\/script>/g) || []).length;
  if (opens !== closes) problems.push(`script tags unbalanced (${opens}/${closes})`);
  for (const m of src.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(m[0].slice(0, m[0].indexOf('>')))) continue;
    try { new vm.Script(m[1], { filename: f }); } catch (e) { problems.push('script does not compile: ' + e.message); }
  }
  if (/innerHTML\s*=/.test(src)) problems.push('uses innerHTML (use textContent / DOM nodes)');
  console.log(`${problems.length ? 'FAIL' : 'PASS'} ${f}${problems.length ? ' — ' + problems.join('; ') : ''}`);
  if (problems.length) failed++;
}
process.exit(failed ? 1 : 0);
