// The help of a tool is the comment at its top: with --help, or with an option that it doesn't know, a tool prints that and does nothing.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** [known] are all options, with their --. */
export function help(url, args, known) {
  const odd = args.find((a) => /^--?[a-z]/.test(a) && !known.includes(a));
  if (!odd) return;
  const lines = readFileSync(fileURLToPath(url), 'utf8').split('\n').slice(1), end = lines.findIndex((l) => !l.startsWith('//')), asked = ['--help', '-h'].includes(odd);
  console.log([...asked ? [] : [`There is no option ${odd}\n`], ...lines.slice(0, end).map((l) => l.replace(/^\/\/ ?/, ''))].join('\n'));
  process.exit(asked ? 0 : 1);
}
