// The words of a lesson as HTML, for search engines and for a browser without JavaScript. The formulas are made by the kit
// itself (tex() and rich() of lessons/kit.js), with the few things of a document that those two use.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { ROOT } from '../tools/data.mjs';

export const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

class Fake {
  constructor(tag) { Object.assign(this, { localName: tag, attributes: {}, all: [], style: {} }); }
  append(...kids) { this.all.push(...kids.flatMap((k) => (k instanceof Fake && !k.localName ? k.all : [k]))); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  set className(value) { this.attributes.class = value; }
  get children() { return this.all.filter((k) => k instanceof Fake); }
  get firstElementChild() { return this.children[0] ?? null; }
  get textContent() { return this.all.map((k) => (k instanceof Fake ? k.textContent : k)).join(''); }
  get html() {
    const inside = this.all.map((k) => (k instanceof Fake ? k.html : escape(k))).join('');
    if (!this.localName) return inside;
    const style = Object.entries(this.style).map(([k, v]) => (k === 'cssText' ? v : `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`)).join(';');
    const given = { ...this.attributes, ...(style ? { style } : {}) };
    return `<${this.localName}${Object.entries(given).map(([k, v]) => ` ${k}="${escape(v)}"`).join('')}>${inside}</${this.localName}>`;
  }
}
const kit = createContext({});
runInContext(readFileSync(join(ROOT, 'lessons/kit.js'), 'utf8'), kit);
const say = runInContext('say', kit);
// A link in a text: the words of a lesson are only on its own page, three folders down.
runInContext('host', kit).link = (key) => ({ href: `../../../${key}/` });
kit.document = { createElement: (t) => new Fake(t), createElementNS: (_, t) => new Fake(t), createDocumentFragment: () => new Fake('') };

export const rich = (text) => kit.rich(text).html;
export const formula = (text) => kit.tex(text, true).html;
/** A text without its marks, for a description or a search. */
export const bare = (text) => kit.rich(String(text)).textContent;

/** An option: its words, or those for a picture. */
const named = (o) => o?.say ?? o;
/** What is wrong with the texts of a lesson, or nothing: a formula the kit doesn't know, or a part that is missing. */
export function readable(lesson) {
  try {
    words(lesson);
    for (const q of [...lesson.questions, ...(lesson.practice ?? [])]) for (const t of [q.ask, q.hint, q.before, q.unit, q.why, q.options].flat().map(named)) if (t) rich(t);
    for (const t of lesson.sources ?? []) rich(t);
    for (const t of [lesson.move.say ?? '', lesson.more ?? '', ...lesson.move.tasks.flatMap((t) => [t.ask, t.done])]) rich(t);
    return '';
  } catch (e) { return e.message; }
}

/** The questions come last, after everything that explains: who looks something up doesn't meet them. */
export function words(lesson) {
  const p = (t) => `<p>${rich(t)}</p>`, n = lesson.name, code = (x) => (x.code ? `<pre class="code"><code>${escape(x.code.join('\n'))}</code></pre>` : '');
  const answer = (q) => (q.options ? rich(q.options[q.right]) : `${say(q.number, 6)}${q.unit ? ` ${rich(q.unit)}` : ''}`);
  const why = (q) => rich(Array.isArray(q.why) ? q.why[q.right] : q.why);
  const part = (title, inside) => (inside ? `<h2>${title}</h2>\n${inside}` : '');
  const sources = part('Sources', lesson.sources?.length ? `<ul>${lesson.sources.map((s) => `<li>${rich(s)}</li>`).join('')}</ul>` : '');
  const asked = (list) => `<section class="asks">\n${part('Questions', list.join('\n'))}\n</section>`;
  // For small children what is right is a picture, and its sentence says all.
  if (lesson.young) {
    return [p(n.text[0]), part('Remember', p(lesson.keep)), part('For grown-ups', lesson.more && p(lesson.more)), sources,
      asked(lesson.questions.map((q) => `<details><summary>${rich(q.ask)}</summary>${q.options ? `<ul>${q.options.map((o) => `<li>${rich(o.say)}</li>`).join('')}</ul>` : ''}<p>${why(q)}</p></details>`))].filter(Boolean).join('\n');
  }
  const first = lesson.guess && { ...lesson.guess, why: lesson.guess.then };
  return [
    ...n.text.map(p), ...[n.formula ?? []].flat().map((f) => `<div class="formula">${formula(f)}</div>`), code(n), part('Remember', p(lesson.keep)),
    n.terms ? `<dl class="terms">${n.terms.map(([t, d]) => `<dt>${rich(t)}</dt><dd>${rich(d)}</dd>`).join('')}</dl>` : '', ...(n.more ?? []).map(p), sources,
    asked([first, ...lesson.questions].filter(Boolean).map((q) => `<details><summary>${rich(q.ask)}</summary>${code(q)}<p><b>${answer(q)}</b>. ${why(q)}</p></details>`)),
  ].filter(Boolean).join('\n');
}
