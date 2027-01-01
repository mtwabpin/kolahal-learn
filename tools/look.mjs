#!/usr/bin/env node
// Goes through lessons as a person would, in a browser without a window, says what is wrong, and makes a picture of each step.
//
//   node tools/look.mjs chemistry/atoms                 every lesson of the chapter
//   node tools/look.mjs chemistry/atoms/build-an-atom   one lesson
//   node tools/look.mjs                                 every lesson there is
//   --light, --dark     one theme only. Without it, both
//   --out <folder>      where the pictures go: <lesson>-<theme>.png, all steps side by side. Without it, no pictures
//   --quick             no pictures, one width
//   --off               with questions turned off: first step by step, as in Kolahal, then as one page, as on the website. It says how tall that is
//   --say               what a voice reads in lessons for small children, in order: read it aloud yourself
//
// Exit status: 0 when every lesson is fine, 1 when one isn't.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { browser, sleep } from './chrome.mjs';
import { ROOT, issues, lessons, solid, unread } from './data.mjs';
import { help } from './help.mjs';

const args = process.argv.slice(2), flag = (f) => args.includes(f), outAt = args.indexOf('--out'), out = outAt >= 0 ? resolve(args[outAt + 1]) : null;
help(import.meta.url, args.filter((_, i) => outAt < 0 || i !== outAt + 1), ['--light', '--dark', '--out', '--quick', '--off', '--say']);
const wanted = args.filter((a, i) => !a.startsWith('--') && i !== outAt + 1 | outAt < 0);
const list = lessons().filter(({ key }) => !wanted.length || wanted.some((w) => key === w || key.startsWith(`${w}/`)));
if (!list.length) { console.log([`No lesson at ${wanted.join(', ')}`, ...unread].join('\n')); process.exit(1); }
const bad = [];
for (const line of issues().filter((l) => list.some(({ key }) => l.startsWith(key)))) bad.push(line);

const THEMES = {
  dark: { card: '#26233a', text: '#e0def4', muted: '#908caa', accent: '#ebbcba', 'on-accent': '#191724', tile: '#ffffff14', line: '#403d52', good: '#9ccfa0', warn: '#f6c177', bad: '#eb6f92', info: '#9ccfd8', link: '#c4a7e7' },
  light: { card: '#fffaf3', text: '#575279', muted: '#797593', accent: '#b4637a', 'on-accent': '#faf4ed', tile: '#5752790f', line: '#dfdad9', good: '#56785e', warn: '#a8690a', bad: '#b4375c', info: '#35718a', link: '#907aa9' },
};
// As Kolahal's own style of a web card (WebPage.kt).
const BASE = `--font:system-ui,sans-serif;--mono:monospace;--text-size:16px}html{background:var(--card);color:var(--text);accent-color:var(--accent);font:var(--text-size)/1.5 var(--font);overflow:hidden}
body{margin:0;padding:16px;overflow-wrap:break-word}h1,h2,h3{font-weight:500}img,svg,canvas{max-width:100%}button{background:var(--accent);color:var(--on-accent);border:0;border-radius:24px;font:inherit;min-height:48px;padding:0 20px}input[type=range]{width:100%;min-height:48px;margin:0}`;
const off = flag('--off'), pages = [];
const page = (theme, data, file, is3d) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${pathToFileURL(join(ROOT, 'lessons'))}/">
<style>:root{${Object.entries(THEMES[theme]).map(([k, v]) => `--${k}:${v}`).join(';')};color-scheme:${theme};${BASE}</style><link rel="stylesheet" href="kit.css"><div id="lesson"></div>
<script src="kit.js"></script>${data.young ? '<script src="young.js"></script>' : ''}${is3d ? '<script src="solid.js"></script>' : ''}<script src="${file}.js"></script><script>const DATA=${JSON.stringify(data).replace(/</g, '\\u003c')};
${data.young ? `const SAID=[];Object.assign(host,{canSpeak:true,reading:${theme === 'dark'},speak:(t)=>SAID.push(t)});aloud.touched=true;` : ''}host.questions=${!off};lesson(DATA)</script>`;

/** What asks something on the page as it is now. Nothing does before a lesson is done, and nothing at all with questions turned off. */
const ASKING = `[...document.querySelectorAll('.options, .keys, .offer, .check, .quiet, [data-question]')].map((e) => e.className || e.localName).join(', ')`;

/** What can be seen to be wrong on the page as it is now: a list of lines. */
const LOOK = `(() => {
  const out = [], tall = document.body.getBoundingClientRect().height, wide = document.documentElement.scrollWidth;
  if (tall > 1190 && !host.whole) out.push('is ' + Math.round(tall) + ' px tall: a card shows 1200');
  if (/\\[object /.test(document.getElementById('lesson').innerText)) out.push('shows something that is no text: ' + /.*\\[object .*/.exec(document.getElementById('lesson').innerText)[0].slice(0, 60));
  if (wide > innerWidth + 1) out.push('is wider than the page by ' + (wide - innerWidth) + ' px');
  for (const stage of document.querySelectorAll('.stage')) {
    const s = stage.getBoundingClientRect();
    if (s.height > 350) out.push('the drawing is ' + Math.round(s.height) + ' px tall: 350 at most, so there is room to scroll by');
    const seen = [...stage.querySelectorAll('svg text')].filter((t) => { for (let e = t; e && e !== stage; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .1) return false; } return t.textContent.trim(); });
    const boxes = seen.map((t) => [t.textContent, t.getBoundingClientRect()]);
    for (const [t, b] of boxes) if (b.left < s.left - 13 || b.right > s.right + 13 || b.top < s.top - 6 || b.bottom > s.bottom + 6) out.push('"' + t + '" is outside the drawing');
    boxes.forEach(([t, a], i) => boxes.slice(i + 1).forEach(([u, b]) => {
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 3 && h > 5) out.push('"' + t + '" and "' + u + '" are on each other');
    }));
  }
  for (const b of document.querySelectorAll('#lesson button')) {
    const r = b.getBoundingClientRect();
    const least = b.closest('.young') ? 64 : 48;
    if (r.width && b.closest('#steps') === null && (r.height < least - 1 || r.width < least - 1)) out.push('the button "' + (b.textContent || b.ariaLabel) + '" is ' + Math.round(r.width) + ' by ' + Math.round(r.height) + ' px: ' + least + ' at least');
    if (b.scrollWidth > b.clientWidth + 1) out.push('the words of the button "' + b.textContent + '" are cut off');
  }
  for (const f of document.querySelectorAll('.formula, .ask')) if (f.scrollWidth > f.clientWidth + 1) out.push('a formula is ' + (f.scrollWidth - f.clientWidth) + ' px wider than its card: ' + f.textContent.slice(0, 60));
  return out;
})()`;

/** Formulas inside the words that are wider than a narrow card: in hints, explanations and the small print too, which are never all on the page at once. */
const WORDS = `(() => {
  const out = [], box = make('p', 'verdict', '');
  document.getElementById('lesson').append(box);
  const walk = (x, at) => {
    if (typeof x === 'string') {
      if (!x.includes('$')) return;
      box.replaceChildren(rich(x));
      const edge = box.getBoundingClientRect().right - 16;
      for (const m of box.querySelectorAll('math')) { const over = Math.round(m.getBoundingClientRect().right - edge); if (over > 1) out.push(at + ': a formula is ' + over + ' px wider than its card: ' + m.textContent.slice(0, 60)); }
    } else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'formula' && k !== 'code') walk(v, at ? at + ' ' + (/^\\d+$/.test(k) ? +k + 1 : k) : k);
  };
  walk(DATA, '');
  box.remove();
  return out;
})()`;

const b = await browser(), sheets = [];
try {
  for (const { key, lesson, chapter } of list) {
    const next = chapter.lessons[chapter.lessons.indexOf(lesson) + 1]?.title, data = { ...lesson, next };
    for (const theme of ['dark', 'light'].filter((t) => (flag('--light') || flag('--dark') ? flag(`--${t}`) : !(flag('--quick') && t === 'light')))) {
      const width = theme === 'light' ? 328 : 380, pictures = [], from = bad.length;
      const wrong = (where, what) => bad.push(`${key} (${theme}, ${width} px) ${where}: ${what}`);
      const look = async (where) => {
        for (const line of await b.js(LOOK)) wrong(where, line);
        if (!out) return;
        const h = Math.ceil(await b.js('document.body.getBoundingClientRect().height'));
        await sleep(60);
        pictures.push((await b.picture({ x: 0, y: 0, width, height: Math.max(h, 100) })).toString('base64'));
      };
      const click = (selector) => b.js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) throw new Error('nothing at ' + ${JSON.stringify(selector)}); e.click(); })()`);
      b.errors.length = 0;
      await b.size(width, 780, 1.5);
      const file = join(process.env.TMPDIR ?? '/tmp', `learn-${process.pid}.html`);
      writeFileSync(file, page(theme, data, lesson.move.visual, solid(lesson)));
      try {
        await b.open(pathToFileURL(file).href);
        const move = 'Try it', quiet = async (where) => { const asks = await b.js(ASKING); if (asks) wrong(where, `asks something: ${asks}`); };
        if (width < 340) for (const line of await b.js(WORDS)) wrong('words', line);
        await sleep(solid(lesson) ? 500 : 120);
        await look(move);
        await quiet(move);
        for (const [i, t] of lesson.move.tasks.entries()) {
          const can = await b.js(`[typeof learn.drawn.checks?.[${JSON.stringify(t.check)}], typeof learn.drawn.solve?.[${JSON.stringify(t.check)}]].join()`);
          if (can !== 'function,function') { wrong(move, `the drawing needs checks.${t.check} and solve.${t.check}`); continue; }
          if (await b.js(`document.querySelector('.task').classList.contains('right')`)) wrong(move, `task ${i + 1} is done before anything was moved`);
          await b.js(`void learn.drawn.solve[${JSON.stringify(t.check)}]()`);
          await sleep(solid(lesson) ? 200 : 60);
          if (!await b.js(`document.querySelector('.task').classList.contains('right')`)) wrong(move, `task ${i + 1} isn't done after solve.${t.check}()`);
          await look(`${move}, task ${i + 1} done`);
          // The next task, as it begins: what it marks is seen only then.
          if (lesson.young) { if (i + 1 < lesson.move.tasks.length) { await click('.foot button:last-child'); await look(`${move}, task ${i + 2}`); } } else if (i + 1 < lesson.move.tasks.length && await b.js(`!!document.querySelector('.task button')`)) await click('.task button');
        }
        await click('.foot button:last-child');
        await look('What it is');
        await quiet('What it is');
        await click('.foot button:last-child');
        await look('Remember');
        if (off) {
          await quiet('Remember');
          if (!lesson.young) {
            await b.js('host.whole = true; void lesson(DATA)');
            await sleep(solid(lesson) ? 500 : 120);
            await look('one page');
            for (const t of lesson.move.tasks) {
              await b.js(`void learn.drawn.solve[${JSON.stringify(t.check)}]()`);
              await sleep(solid(lesson) ? 200 : 60);
              if (!await b.js(`document.querySelector('.task').classList.contains('right')`)) wrong('one page', `solve.${t.check}() doesn't do its task`);
              if (await b.js(`!!document.querySelector('.task button')`)) await click('.task button');
            }
            await look('one page, all tasks done');
            await quiet('one page');
            if (await b.js(`document.getElementById('steps') !== null`)) wrong('one page', 'has steps');
            pages.push({ key, width, tall: Math.round(await b.js('document.body.getBoundingClientRect().height')) });
          }
        } else await click(lesson.young ? '.foot .check' : '.offer .tonal');
        if (!off && lesson.guess) {
          await look('the first question');
          await click(`.options button[data-option="${lesson.guess.right ? 0 : 1}"]`);
          await click(`.options button[data-option="${lesson.guess.right}"]`);
          if (!await b.js(`document.querySelector('.verdict b')?.textContent.startsWith('Right')`)) wrong('the first question', 'the right answer is not taken as right');
          await look('the first question, answered');
          await click('.foot button:last-child');
        }
        for (const [i, q] of off ? [] : lesson.questions.entries()) {
          if (i === 0 || i === 1 || lesson.young) await look(`question ${i + 1}`);
          if (lesson.young) {
            // First a wrong one, to see what a child is told then.
            if (q.options) {
              for (let k = 1; k < q.options.length; k++) { await click(`.options button[data-option="${(q.right + k) % q.options.length}"]`); if (k === 1) await look(`question ${i + 1}, a wrong one`); }
              await click(`.options button[data-option="${q.right}"]`);
            } else {
              await click('.foot button:last-child');
              if (await b.js(`document.querySelector('.task').classList.contains('right')`)) { wrong(`question ${i + 1}`, 'is right before anything was moved'); await click('.foot button:last-child'); continue; }
              await look(`question ${i + 1}, a wrong one`);
              const can = await b.js('typeof learn.drawn.solve?.right');
              if (can !== 'function') throw new Error(`question ${i + 1}: the drawing needs checks.right and solve.right`);
              await b.js(`void learn.drawn.solve.right()`);
              await click('.foot button:last-child');
            }
            if (!await b.js(`document.querySelector('.task').classList.contains('right')`)) wrong(`question ${i + 1}`, 'the right answer is not taken as right');
            await look(`question ${i + 1}, answered`);
            await click('.foot button:last-child');
            continue;
          }
          if (q.options) await click(`.options button[data-option="${q.right}"]`);
          else {
            for (const c of String(q.number).replace('-', '')) await b.js(`[...document.querySelectorAll('.keys button')].find((k) => k.textContent === ${JSON.stringify(c)}).click()`);
            if (q.number < 0) await b.js(`[...document.querySelectorAll('.keys button')].find((k) => k.textContent === '±').click()`);
            await click('.keys .check');
          }
          if (!await b.js(`document.querySelector('.verdict b')?.textContent.startsWith('Right')`)) wrong(`question ${i + 1}`, 'the right answer is not taken as right');
          if (i === 0) await look(`question ${i + 1}, answered`);
          await click('.foot button:last-child');
        }
        if (!off) {
          await look('Remember, with the answers');
          if (!await b.js(`!!document.querySelector('.keep, .young .more')`)) wrong('the end', 'the questions don\'t lead back to what to remember');
        }
        if (lesson.young && theme === 'dark') {
          const said = await b.js('SAID');
          for (const t of said) if (/[^\p{L}\p{N}\s.,:?'’-]/u.test(t)) wrong('voice', `can't say "${t}"`);
          if (flag('--say')) console.log(`\n${lesson.title}\n  ${said.join('\n  ')}`);
        }
        if (!lesson.young && !off) {
        // The questions for practice, for their formulas and their height.
        await b.js(`void practice({ questions: DATA.practice })`);
        for (const q of lesson.practice) {
          for (const line of await b.js(LOOK)) wrong('practice', line);
          await b.js(`(() => { const box = document.createElement('div'); for (const t of ${JSON.stringify([q.why, q.hint].flat().filter(Boolean))}) box.append(rich(t)); })()`);
          if (q.options) await click(`.options button[data-option="${q.right}"]`);
          else { for (let k = 0; k < 2 && !await b.js(`!!document.querySelector('.foot button')`); k++) { await b.js(`[...document.querySelectorAll('.keys button')].find((x) => x.textContent === '0')?.click()`); await b.js(`document.querySelector('.keys .check')?.click()`); } }
          await click('.foot button:last-child');
        }
        }
      } catch (e) { wrong('', e.message.split('\n').slice(0, 3).join(' ')); }
      for (const e of b.errors) wrong('error', e.split('\n').slice(0, 3).join(' '));
      if (out && pictures.length) {
        // All steps side by side, or in two rows or three when there are many, made by the browser itself.
        const across = pictures.length > 12 ? Math.ceil(pictures.length / Math.ceil(pictures.length / 7)) : pictures.length, wide = (width + 8) * across + 8;
        const sheet = `<!doctype html><body style="margin:0;padding:8px;background:#777;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;box-sizing:border-box;width:${wide}px">${pictures.map((p) => `<img style="width:${width}px" src="data:image/png;base64,${p}">`).join('')}`;
        writeFileSync(file, sheet);
        await b.size(wide, 900, 1);
        await b.open(pathToFileURL(file).href);
        const h = Math.ceil(await b.js('document.body.scrollHeight'));
        mkdirSync(out, { recursive: true });
        const name = join(out, `${lesson.id}-${theme}.png`);
        writeFileSync(name, await b.picture({ x: 0, y: 0, width: wide, height: h }));
        sheets.push(name);
      }
      (await import('node:fs')).rmSync(file, { force: true });
      console.log(`${bad.length > from ? 'BAD' : 'ok '} ${key} ${theme}`);
    }
  }
} finally { await b.close(); }
for (const line of [...new Set(bad)]) console.log(`  ${line}`);
if (pages.length) for (const width of [380, 328]) {
  const all = pages.filter((p) => p.width === width).sort((x, y) => y.tall - x.tall);
  if (all.length) console.log(`one page at ${width} px: ${all.filter((p) => p.tall <= 1190).length} of ${all.length} are at most 1190 px tall, the tallest is ${all[0].tall} px (${all[0].key})`);
}
for (const s of sheets) console.log(s);
process.exit(bad.length ? 1 : 0);
