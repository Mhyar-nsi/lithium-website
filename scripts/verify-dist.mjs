// Checks the production build in dist/: required pages exist, assets use the
// /lithium base path, and local links resolve to generated files.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const base = '/lithium';
const required = [
  'index.html',
  'features/index.html',
  'screenshots/index.html',
  'architecture/index.html',
  'changelog/index.html',
  '404.html',
  'docs/index.html',
  'docs/getting-started/index.html',
  'docs/installation/index.html',
  'docs/security/index.html',
];
let failures = 0;
const fail = (message) => { failures++; console.error('FAIL ' + message); };
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

if (!existsSync(root)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}
for (const page of required) {
  if (!existsSync(join(root, page))) fail('missing page ' + page);
}
const files = walk(root);
const html = files.filter((f) => extname(f) === '.html');
for (const file of html) {
  const text = readFileSync(file, 'utf8');
  if (!text.includes('rel="canonical"')) fail(file + ' has no canonical link');
  for (const match of text.matchAll(/(?:href|src)="(\/lithium\/[^"#?]*)/g)) {
    const target = match[1].slice(base.length) || '/';
    const rel = target.endsWith('/') ? target + 'index.html' : target;
    const path = join(root, rel.replace(/^\//, ''));
    if (!existsSync(path) && !existsSync(join(root, 'index.html')) === false && extname(path) === '') {
      fail(file + ' links to missing route ' + match[1]);
    } else if (extname(path) !== '' && !existsSync(path)) {
      fail(file + ' links to missing file ' + match[1]);
    }
  }
  // Root-relative links that bypass the base path break on GitHub Pages.
  for (const match of text.matchAll(/(?:href|src)="(\/(?!lithium\/)[^"]*)"/g)) {
    if (match[1].startsWith('//')) continue;
    fail(file + ' uses a root-relative URL without /lithium: ' + match[1]);
  }
}
console.log(`Checked ${html.length} HTML files, ${files.length} files in dist/. Failures: ${failures}`);
process.exit(failures ? 1 : 0);
