#!/usr/bin/env node
// Says what is wrong with the lessons' data. Exit status: 1 when something is.
import { readable } from '../site/words.mjs';
import { issues, lessons, unused } from './data.mjs';

const found = [...issues(), ...lessons().map(({ key, lesson }) => [key, readable(lesson)]).filter(([, w]) => w).map((x) => x.join(': ')), ...unused().map((f) => `lessons/${f}: no lesson uses it`)];
for (const line of found) console.log(line);
console.log(found.length ? `${found.length} to look at` : 'The lessons are fine');
process.exit(found.length ? 1 : 0);
