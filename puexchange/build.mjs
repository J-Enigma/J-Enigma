// Wraps each file in src/pages with src/layout.html. Run: node build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const layout = read('src/layout.html'), stores = read('src/stores.html').trim();
for (const file of readdirSync(new URL('src/pages/', import.meta.url))) {
  const page = read('src/pages/' + file);
  const meta = key => page.match(new RegExp(`<!-- ${key}: (.*?) -->`))[1];
  const content = page.replace(/^<!-- (title|description): .*-->\n/gm, '').trim();
  const html = layout
    .replaceAll('{{title}}', () => meta('title'))
    .replaceAll('{{description}}', () => meta('description'))
    .replace('{{content}}', () => content)
    .replaceAll('{{stores}}', () => stores)
    .replace(`<a href="${file}">`, `<a href="${file}" aria-current="page">`);
  writeFileSync(new URL(file, import.meta.url), html);
  console.log('built', file);
}
