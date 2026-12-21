import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const html = readFileSync('public/care-flows/epaharmacy.html', 'utf8');
for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  new Script(match[1]);
}
console.log('Pharmacy inline scripts parse');
