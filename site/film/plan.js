// The plan of a film: which words are shown when, and when the finger moves. Only plain functions, so the page, the tool and the tests share them.
// Times are in seconds from the start of the film, sizes in pixels of the video.

/** The picture, and what the apps for short videos put over it at each side: nothing important goes there. */
export const SIZE = [1080, 1920];
export const SAFE = { top: 220, bottom: 420, left: 60, right: 140 };
export const SUBJECTS = ['first', 'primary', 'math', 'statistics', 'physics', 'chemistry', 'biology', 'earth', 'things', 'economy', 'programming', 'computers', 'learning-machines', 'engineering-math', 'engineering-physics', 'engineering'];
/** How long a film may be before it is played faster, and how much faster at most. */
const LONG = 45, HURRY = 0.86;

// ---- Words ----

const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', eta: 'η', psi: 'ψ', chi: 'χ',
  Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Gamma: 'Γ', Phi: 'Φ', Theta: 'Θ', Lambda: 'Λ', Psi: 'Ψ' };
const SIGNS = { cdot: ' · ', times: ' × ', div: ' ÷ ', pm: ' ± ', le: ' ≤ ', ge: ' ≥ ', ne: ' ≠ ', approx: ' ≈ ', to: ' → ', rightarrow: ' → ', Rightarrow: ' ⇒ ', rightleftharpoons: ' ⇌ ', infty: '∞', degree: '°', in: ' ∈ ',
  cup: ' ∪ ', cap: ' ∩ ', sum: '∑', prod: '∏', int: '∫', prime: '′', angle: '∠', dots: '…', cdots: '…', land: ' ∧ ', lor: ' ∨ ', neg: '¬', partial: '∂', hbar: 'ħ', quad: ' ', left: '', right: '', ell: 'ℓ', R: 'ℝ', N: 'ℕ', Z: 'ℤ' };
const UP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', n: 'ⁿ' };
const DOWN = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };

/** A formula as one line of text, for subtitles: \frac{a}{b} is a/b, x^2 is x². */
export function flatTex(source) {
  const tokens = source.match(/\\[A-Za-z]+|\\.|[\s\S]/g) ?? [];
  let i = 0;
  const bracket = (s) => (/^[\wͰ-Ͽ.²³√∞]*$/.test(s) ? s : `(${s})`);
  const small = (s, map, sign) => ([...s].every((c) => map[c]) ? [...s].map((c) => map[c]).join('') : `${sign}${bracket(s)}`);
  const group = (raw) => {
    while (tokens[i] === ' ') i++;
    if (tokens[i] !== '{') return one(raw);
    i++;
    let out = '';
    while (i < tokens.length && tokens[i] !== '}') out += one(raw);
    i++;
    return raw ? out : out.replace(/ +/g, ' ').trim();
  };
  function one(raw) {
    const t = tokens[i++] ?? '';
    if (raw) return t;
    if (t === '{') { i--; return group(); }
    if (t === '^') { const s = group(); return s === '°' || s === '′' ? s : small(s, UP, '^'); }
    if (t === '_') return small(group(), DOWN, ' ');
    if (t === '-') return '−';
    if (t === '&') return ' ';
    if ('=<>+'.includes(t)) return ` ${t} `;
    if (/^\s$/.test(t)) return ' ';
    if (t[0] !== '\\') return t;
    const name = t.slice(1);
    if (name === 'frac') { const a = group(), b = group(); return `${bracket(a)}/${bracket(b)}`; }
    if (name === 'binom') { const a = group(), b = group(); return `(${a} over ${b})`; }
    if (name === 'sqrt') {
      let root = '';
      if (tokens[i] === '[') { i++; while (i < tokens.length && tokens[i] !== ']') root += one(); i++; }
      return `${root ? small(root, UP, '') : ''}√${bracket(group())}`;
    }
    if (name === 'text') return group(true);
    if (/^(vec|bar|hat|matrix|grid|cases|[a-f])$/.test(name)) return group();
    if (t === '\\\\') return '; ';
    if (/^[^A-Za-z]$/.test(name)) return ', ;'.includes(name) ? ' ' : name;
    return GREEK[name] ?? SIGNS[name] ?? name;
  }
  let out = '';
  while (i < tokens.length) out += one();
  return out.replace(/\s+/g, ' ').replace(/([([]) /g, '$1').replace(/ ([)\].,])/g, '$1').trim();
}
/** A text with only the words of its links to other lessons: a film leads nowhere. */
const unlinked = (text) => String(text).replace(/\[\[[a-z0-9/-]+\|([^\]]+)\]\]/g, '$1');
/** A lesson without links, from its JSON. */
export const lessonFrom = (json) => JSON.parse(json, (_, v) => (typeof v === 'string' ? unlinked(v) : v));
/** Words with marks as plain text. */
export const flat = (text) => unlinked(text).replace(/\$([^$]+)\$/g, (_, t) => flatTex(t)).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[[a-f]:([^\]]+)\]/g, '$1');

/** The words of a text, each with its marks. What is between $ $, ** **, ` ` or [a: ] stays in one piece. */
export const tokens = (text) => String(text).match(/(?:\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*|\[[a-f]:[^\]]+\]|[^\s$*[`]|[$*[`])+/g) ?? [];
/** How many words a text is to read. A formula counts by its length. */
export const count = (text) => tokens(text).reduce((n, t) => n + (/\$/.test(t) ? Math.max(1, Math.round(flat(t).length / 5)) : flat(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length), 0);

const ENDS = /[.?!:]["”)]*$/, PAUSE = /[,;:]$/, JOINS = /^(and|but|or|so|because|which|that|when|while|if|then|than|as|until|with)$/i;
/**
 * A text in the pieces that are shown one after another: whole sentences together up to [most] words, and a longer sentence
 * cut where one would pause, if both parts are worth reading alone.
 */
export function pieces(text, most = 12) {
  const all = tokens(text), sentences = [];
  let now = [];
  all.forEach((t, i) => {
    now.push(t);
    const next = all[i + 1];
    if (!next || (ENDS.test(flat(t)) && !/^(e\.g|i\.e|vs|Dr|Mr)\.$/.test(t) && !/^[a-z]/.test(flat(next)))) { sentences.push(now); now = []; }
  });
  const size = (list) => count(list.join(' '));
  const cut = (list) => {
    if (size(list) <= most + 2) return [list];
    let best = null;
    for (let i = 3; i <= list.length - 3; i++) {
      const pause = PAUSE.test(flat(list[i - 1])), joins = JOINS.test(flat(list[i])), far = Math.abs(size(list.slice(0, i)) - size(list) / 2);
      if (!pause && !joins && size(list) <= most * 1.6) continue;
      const cost = far + (/[:;]$/.test(flat(list[i - 1])) ? -2 : pause ? 0 : joins ? 2 : 9);
      if (!best || cost < best.cost) best = { cost, i };
    }
    return best ? [...cut(list.slice(0, best.i)), ...cut(list.slice(best.i))] : [list];
  };
  const out = [];
  for (const s of sentences) {
    const parts = cut(s), last = out.at(-1);
    if (last && parts.length === 1 && size(last) + size(s) <= most) last.push(...s);
    else out.push(...parts.map((p) => [...p]));
  }
  return out.map((p) => p.join(' '));
}
/** How long a text is shown, so that it can be read once without hurry. */
export const reading = (text) => Math.max(1.4, 0.65 + count(text) * 0.26);

// ---- Scenes ----

/** The names of the scenes a film can have, in order: 'question', 'task-1', …, 'answer', 'keep', 'end'. One for small children: 'task-1', …, 'name', 'choose', 'keep', 'end'. */
export const sceneNames = (lesson, line = '') => [...(lesson.young ? [] : ['question']), ...lesson.move.tasks.map((_, i) => `task-${i + 1}`), ...(lesson.young ? ['name', 'choose'] : ['answer']), 'keep', ...(line ? ['end'] : [])];

/**
 * When everything is shown: { scenes, seconds, tempo }. moving has the seconds that the finger needs for each task, from the
 * drawing. A scene is { name, from, to, items }; an item is { kind, text, from, to }. A task has also begin and solved: when the finger starts and is done.
 */
export function plan(given, moving, { scenes = null, line = '', clean = false } = {}) {
  const lesson = lessonFrom(JSON.stringify(given));
  const wanted = sceneNames(lesson, line).filter((n) => (!scenes || scenes.includes(n) || n === 'end') && !(clean && !n.startsWith('task')));
  const at = (k) => {
    const out = [];
    let t = 0;
    const read = (text) => reading(text) * k;
    for (const name of wanted) {
      const s = { name, from: t, items: [] }, put = (kind, text, from, to, more) => s.items.push({ kind, text, from, to, ...more });
      if (name === 'question') {
        const parts = pieces(lesson.guess.ask, 16), first = parts.slice(0, -1);
        for (const p of first) { put('lead', p, t, t + read(p)); t += read(p); }
        const asked = t, last = parts.at(-1);
        const { code } = lesson.guess;
        t += Math.max(1.3, read(last) * 0.8) + (code ? Math.min(3, 0.5 + code.length * 0.4) * k : 0);
        const options = lesson.guess.options.map((text) => { const from = t; t += (0.45 + count(text) * 0.17) * k; return { text, from }; });
        t += 0.8;
        if (code) put('code', code.join('\n'), asked, t, { silent: true });
        put('ask', last, asked, t, { said: options[0]?.from ?? t });
        options.forEach(({ text, from }, i) => put('option', text, from, t, { said: options[i + 1]?.from ?? t, i }));
      } else if (name.startsWith('task')) {
        const i = Number(name.slice(5)) - 1, task = lesson.move.tasks[i], ask = pieces(task.ask), done = pieces(task.done);
        // The first time, a moment to look at the drawing before anything moves in it.
        const looks = out.at(-1)?.name.startsWith('task') ? 0 : 0.7;
        const reads = ask.map(read), all = reads.reduce((a, b) => a + b, 0);
        s.begin = t + looks + Math.max(1.1 * k, all - reads.at(-1) * 0.45);
        s.solved = s.begin + moving[i] * k;
        s.task = i;
        const asked = Math.max(s.solved, t + looks + all);
        ask.forEach((p, j) => { const last = j === ask.length - 1; put('caption', p, t, last ? asked : t + reads[j] + (j ? 0 : looks)); t = s.items.at(-1).to; });
        for (const p of done) { put('done', p, t, t + read(p)); t += read(p); }
        t = Math.max(t, s.solved + 1.5);
        s.items.at(-1).to = t;
      } else if (name === 'answer') {
        const then = pieces(lesson.guess.then), formula = [lesson.name.formula ?? []].flat()[0], right = lesson.guess.options[lesson.guess.right], from = t;
        t += Math.max(1.2, (0.6 + count(right) * 0.22) * k);
        const said = t;
        for (const p of then) { put('then', p, t, t + read(p)); t += read(p); }
        if (formula) t += 0.8 * k;
        s.items.at(-1).to = t;
        s.items.unshift({ kind: 'right', text: right, from, to: t, said }, { kind: 'recap', text: pieces(lesson.guess.ask, 16).at(-1), from, to: t, silent: true });
        if (formula) put('formula', formula, said, t, { silent: true });
      } else if (name === 'name') {
        const text = lesson.name.text[0], time = read(text) + 1.4;
        put('say', text, t, t + time);
        put('picture', '', t, t + time, { silent: true, picture: lesson.name.picture });
        t += time;
      } else if (name === 'choose') {
        // The first question of a lesson for small children: two pictures, a moment to think, then the right one.
        const { ask, picture, options, right, why } = lesson.questions[0], from = t, asked = t + read(ask) + 2.2, to = asked + read(why[right]) + 0.9;
        put('say', ask, from, asked);
        if (picture) put('picture', '', from, to, { silent: true, picture });
        options.forEach((o, i) => put('option', '', from + 0.5 + i * 0.4, to, { silent: true, picture: o, lit: i === right ? asked : null, gone: i === right ? null : asked }));
        put('say', why[right], asked, to);
        t = to;
      } else if (name === 'keep') {
        const time = Math.max(2.6, read(lesson.keep) + 0.7);
        put(lesson.young ? 'say' : 'keep', lesson.keep, t, t + time);
        if (lesson.young) put('picture', '', t, t + time, { silent: true, picture: lesson.end });
        t += time;
      } else {
        put('title', lesson.title, t, t + 2.8, { silent: true });
        put('line', line, t + 0.4, t + 2.8);
        t += 2.8;
      }
      s.to = t;
      out.push(s);
    }
    return { scenes: out, seconds: t, tempo: k };
  };
  const easy = at(1);
  return easy.seconds <= LONG ? easy : at(Math.max(HURRY, LONG / easy.seconds));
}

// ---- The words of a film ----

/** What is said in a film and when: [{ from, to, text }], in seconds of the video at this speed. */
export const said = ({ scenes }, speed = 1) => scenes.flatMap((s) => s.items.filter((i) => !i.silent).map((i) => ({ from: i.from / speed, to: (i.said ?? i.to) / speed, text: flat(i.text) }))).sort((a, b) => a.from - b.from);
const two = (n, digits = 2) => String(n).padStart(digits, '0');
const stamp = (seconds) => { const ms = Math.round(seconds * 1000), s = Math.floor(ms / 1000); return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)},${two(ms % 1000, 3)}`; };
/** The words as subtitles, an .srt file. */
export const srt = (film, speed) => said(film, speed).map((l, i) => `${i + 1}\n${stamp(l.from)} --> ${stamp(l.to)}\n${l.text}\n`).join('\n');
/** The words as a script to read out, with the time at which each begins. */
export const script = (film, speed) => said(film, speed).map((l) => `${Math.floor(l.from / 60)}:${two(Math.floor(l.from % 60))}  ${l.text}`).join('\n');
