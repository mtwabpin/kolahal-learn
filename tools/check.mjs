#!/usr/bin/env node
// Says what is wrong with the lessons' data. Exit status: 1 when something is.
//   --due    only the lessons with a fact to look at again, as the year in their "until" has come
import { readable } from '../site/words.mjs';
import { due, issues, lessons, pathIssues, unused } from './data.mjs';

if (process.argv.includes('--due')) {
  const list = due();
  for (const { key, until } of list) console.log(`${key}: since ${until}`);
  console.log(list.length ? `${list.length} to look at again` : 'No fact is due');
  process.exit(0);
}
const found = [...issues(), ...pathIssues(), ...lessons().map(({ key, lesson }) => [key, readable(lesson)]).filter(([, w]) => w).map((x) => x.join(': ')), ...unused().map((f) => `lessons/${f}: no lesson uses it`)];
for (const line of found) console.log(line);
console.log(found.length ? `${found.length} to look at` : 'The lessons are fine');
process.exit(found.length ? 1 : 0);
