#!/usr/bin/env node

/**
 * Fails when a heading, title, or button uses the word "it", or stands on a
 * vague subject ("this", "people", "everything"). DESIGN.md has the rule.
 * Blog posts are left alone: their titles belong to their authors.
 *
 * Usage: npm run check-headings
 */

import fs from 'fs';
import path from 'path';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = ['src/pages', 'src/components', 'src/lib'].flatMap(walk)
  .filter((f) => /\.tsx?$/.test(f) && !/blog\/posts|components\/ui\/|\.test\.|transparencyReports|\/blog\//.test(f));

const patterns = [
  /<(?:h[1-4]|figcaption|dt|summary)\b[^>]*>([^<]*)</g, // headings and captions
  /<(?:Pill|Button)\b[^>]*>([^<]*)</g, // buttons
  /\b(?:title|label|name|word|what|say|question)(?:=|: )"([^"]+)"/g, // titles in props and data
  /\btitle=\{<>(.*?)<\/>\}/gs,
];
const banned = /\bit(?:'s|s|self)?\b/i;
const vague = /^(?:this|that|these|those|they|people|things|everything|something|some of)\b/i;

let bad = 0;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const text = match[1].replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      if (!banned.test(text) && !vague.test(text)) continue;
      const line = source.slice(0, match.index).split('\n').length;
      console.log(`${file}:${line}  ${text}`);
      bad++;
    }
  }
}
// Stock AI phrases, banned in body copy as well.
const stock = /in plain (?:english|words|language)|the way you'd (?:tell|say|talk|ask)/gi;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(stock)) {
    console.log(`:  `);
    bad++;
  }
}
if (bad) {
  console.error(`\n${bad} problem(s): a heading with "it" or a vague subject, or a stock AI phrase.`);
  process.exit(1);
}
console.log('Headings name their subjects.');
