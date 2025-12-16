'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIRS = ['src', 'examples', 'scripts'];

function listFiles(d) {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) out.push(...listFiles(p));
    else if (e.isFile() && e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

function main() {
  const files = DIRS.flatMap(x => listFiles(path.join(ROOT, x)));
  let issues = 0;

  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    if (/\t/.test(t)) { console.error('[lint] tabs:', f); issues++; }
    if (/[ \t]+$/m.test(t)) { console.error('[lint] trailing ws:', f); issues++; }
    if (f.includes(path.sep + 'src' + path.sep) && !t.startsWith("'use strict';") && !t.startsWith('"use strict";')) {
      console.error('[lint] missing use strict:', f); issues++;
    }
  }

  if (issues) process.exit(1);
  console.log('[lint] ok', files.length, 'files');
}
main();
