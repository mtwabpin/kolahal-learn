// The kit of every lesson: its steps, its questions, and what a drawing is made of. docs/lessons.md says how to write one.
//
// A lesson is data (courses/<subject>/<chapter>.json) and one drawing (lessons/<name>.js), which calls visual(name, make).
// The page that shows it, in Kolahal or on the website, gives the data and gets the answers: see `host` at the end.
'use strict';

// ---- Numbers ----

const round = (n, digits = 2) => Number(Number(n).toFixed(digits)) + 0;
/** A number in words, with a real minus sign: say(-0.5) is "−0.5". */
const say = (n, digits = 2) => String(round(n, digits)).replace('-', '−');
const exact = (n, digits = 2) => Math.abs(n - round(n, digits)) < 1e-9;
/** "= 0.5", or "≈ 0.33" for one that is rounded: a rounded number is never shown as exact. */
const is = (n, digits = 2) => `${exact(n, digits) ? '=' : '≈'} ${say(n, digits)}`;
const limit = (n, low, high) => Math.min(high, Math.max(low, n));
/** The nearest step, without the dust of 0.1 + 0.2. */
const snap = (n, step) => round(Math.round(n / step) * step, 6);
const TAU = Math.PI * 2;

// ---- Elements ----

/** make('p', 'small', 'text', child…): an element with a class and what is in it. Text is put in as text, never read as HTML. */
function make(tag, className, ...inside) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...inside.filter((x) => x != null));
  return e;
}
const SVG = 'http://www.w3.org/2000/svg';
const icon = (path) => {
  const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', path);
  p.setAttribute('fill', 'currentColor');
  s.append(p);
  return s;
};
const CHECK = 'M9.55 18 3.85 12.3 5.27 10.88 9.55 15.15 18.72 5.97 20.15 7.4Z';
const CROSS = 'M6.4 19 5 17.6 10.6 12 5 6.4 6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4Z';

/** When a finger last lifted on a button. One for all of them: the click that follows lands on whatever is there by then, such as the button of the next step. */
let lifted = -1000;
/**
 * Calls act() for a tap on [button]. Right after a flick of a slider the browser takes the next tap as the end of a fling
 * and sends no click, so a finger that lifts on the button counts by itself.
 */
function press(button, act) {
  button.addEventListener('pointerup', (event) => {
    const b = button.getBoundingClientRect(), { clientX: x, clientY: y } = event;
    if (button.disabled || event.pointerType !== 'touch' || x < b.left || x > b.right || y < b.top || y > b.bottom) return;
    lifted = event.timeStamp;
    act();
  });
  // The mouse the browser would play after the tap: it lands on whatever is there by then, and a slider would jump to it.
  button.addEventListener('touchend', (event) => { if (event.cancelable && Math.abs(event.timeStamp - lifted) < 100) event.preventDefault(); });
  button.addEventListener('click', (event) => { if (event.timeStamp - lifted > 500) act(); });
  return button;
}
const button = (words, className, act) => press(Object.assign(make('button', className, ...[words].flat()), { type: 'button' }), act);

// ---- Mathematics ----

const MATH = 'http://www.w3.org/1998/Math/MathML';
const LETTERS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ',
  tau: 'τ', phi: 'φ', varphi: 'φ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Gamma: 'Γ', Phi: 'Φ', Theta: 'Θ', Lambda: 'Λ', eta: 'η', psi: 'ψ', Psi: 'Ψ', chi: 'χ', kappa: 'κ', xi: 'ξ', zeta: 'ζ',
};
const SIGNS = {
  cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓', le: '≤', ge: '≥', ne: '≠', approx: '≈', equiv: '≡', to: '→', rightarrow: '→', Rightarrow: '⇒',
  Leftrightarrow: '⇔', leftrightarrow: '↔', rightleftharpoons: '⇌', infty: '∞', partial: '∂', nabla: '∇', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆',
  cup: '∪', cap: '∩', emptyset: '∅', forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨', dots: '…', ldots: '…', cdots: '⋯', ll: '≪', gg: '≫', langle: '⟨', rangle: '⟩', perp: '⊥', parallel: '∥', oplus: '⊕', otimes: '⊗', parallel: '∥', angle: '∠',
  degree: '°', prime: '′', propto: '∝', mid: '|', setminus: '∖', circ: '∘', bullet: '•', hbar: 'ħ', ell: 'ℓ', R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', '%': '%', '$': '$', '{': '{', '}': '}', '|': '‖',
};
const NAMES = new Set('sin cos tan cot sec csc log ln exp arcsin arccos arctan sinh cosh tanh arg det gcd lcm min max lim mod dim'.split(' '));
const LARGE = { sum: '∑', prod: '∏', int: '∫', iint: '∬', oint: '∮' };

/**
 * MathML for a formula in a small part of TeX: x^2, x_1, \frac{a}{b}, \sqrt{x}, \sqrt[3]{x}, \sum_{i=1}^{n}, \int_0^1,
 * \lim_{x \to 0}, \vec{v}, \bar{x}, \hat{n}, \binom{n}{k}, \text{words}, \left( … \right), \matrix{a & b \\ c & d},
 * \cases{x & x > 0 \\ -x & x < 0}, the Greek letters and the usual signs. \a{…} to \f{…} give a part its color.
 */
function tex(source, block = false) {
  const el = (tag, kids = [], attributes = {}) => {
    const e = document.createElementNS(MATH, tag);
    e.append(...kids);
    for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
    return e;
  };
  const tokens = source.match(/\\[A-Za-z]+|\\.|\d+(?:[.,]\d+)*|\s+|[\s\S]/g) ?? [];
  let i = 0;
  const peek = () => tokens[i], blank = () => { while (/^\s+$/.test(peek() ?? '')) i++; };
  const wrap = (kids) => (kids.length === 1 ? kids[0] : el('mrow', kids));
  /** What is in { }, or the one next thing. */
  function group() {
    blank();
    if (peek() !== '{') return atom() ?? el('mrow');
    i++;
    const kids = row((t) => t === '}');
    i++;
    return wrap(kids);
  }
  /** The text of { } as it is. */
  function plain() {
    blank();
    if (peek() === '{') i++;
    let text = '';
    while (i < tokens.length && peek() !== '}') text += tokens[i++];
    i++;
    return text;
  }
  function table(attributes) {
    blank();
    i++; // {
    const rows = [];
    let cells = [];
    for (;;) {
      cells.push(el('mtd', row((t) => t === '&' || t === '\\\\' || t === '}')));
      const end = tokens[i++];
      if (end === '&') continue;
      rows.push(el('mtr', cells));
      cells = [];
      if (end !== '\\\\') break;
    }
    return el('mtable', rows, attributes);
  }
  // Brackets as tall as what is between them, and large sums. A phone has no font for mathematics, with which the browser
  // would do it, so they are made by hand, and the browser is told not to.
  const tall = (e) => {
    const kids = [...e.children].map(tall);
    if (e.localName === 'mtable') return [...e.children].reduce((sum, r) => sum + Math.max(1, tall(r)) * 1.25, 0);
    if (e.localName === 'mfrac') return kids[0] + kids[1];
    return Math.max(1, ...kids) + (/^(msup|msub|msubsup|msqrt)$/.test(e.localName) && kids.length > 1 ? 0.15 : 0);
  };
  const fence = (sign, kids = []) => {
    const mo = el('mo', [sign], { stretchy: 'false', fence: 'true' }), k = Math.max(1, ...kids.map(tall));
    if (k > 1.2) mo.style.cssText = `display:inline-block math;transform:scale(${sign === '{' ? 1.3 : 1.1},${round(k * 1.02)})`;
    return mo;
  };
  const between = (open, kids, close) => el('mrow', [...(open ? [fence(open, kids)] : []), ...kids, ...(close ? [fence(close, kids)] : [])]);
  function atom() {
    blank();
    const t = tokens[i++];
    if (t === undefined) return null;
    if (t === '{') {
      const kids = row((x) => x === '}');
      i++;
      return el('mrow', kids);
    }
    if (/^\d/.test(t)) return el('mn', [t]);
    if (/^[A-Za-zµ]$/.test(t)) return el('mi', [t]);
    if (t[0] !== '\\') return el('mo', [{ '-': '−', '*': '·', "'": '′' }[t] ?? t], t === '|' ? { stretchy: 'false', lspace: '.08em', rspace: '.08em' } : '()[]'.includes(t) ? { stretchy: 'false' } : {});
    const name = t.slice(1);
    if (/^[a-f]$/.test(name)) {
      const e = group();
      const box = el('mrow', [e]);
      box.setAttribute('class', `tint ${name}`);
      return box;
    }
    if (name === 'frac') return el('mfrac', [group(), group()]);
    if (name === 'binom') return between('(', [el('mfrac', [group(), group()], { linethickness: '0' })], ')');
    if (name === 'sqrt') {
      blank();
      let degree = null;
      if (peek() === '[') { i++; degree = wrap(row((x) => x === ']')); i++; }
      const under = group();
      // Over a fraction the browser would draw the sign only as tall as one line.
      if (tall(under) > 1.2) return el('mrow', [...(degree ? [el('mpadded', [degree], { voffset: `${round(tall(under) * .35)}em`, class: 'degree' })] : []), el('mrow', [under], { class: 'root' })]);
      return degree ? el('mroot', [under, degree]) : el('msqrt', [under]);
    }
    if (name === 'bmod') return el('mo', ['mod'], { lspace: '.35em', rspace: '.35em' });
    if (name === 'text') return el('mtext', [plain().replace(/^ | $/g, '\u00a0')]);
    if (name === 'vec') return el('mover', [group(), el('mo', ['→'], { stretchy: 'false' })], { accent: 'true' });
    if (name === 'bar') return el('mover', [group(), el('mo', ['¯'], { stretchy: 'true' })], { accent: 'true', class: 'bar' });
    if (name === 'hat') return el('mover', [group(), el('mo', ['^'], { stretchy: 'false' })], { accent: 'true' });
    if (name === 'matrix') return between('[', [table({})], ']');
    if (name === 'grid') return between('|', [table({})], '|');
    if (name === 'cases') return between('{', [table({ class: 'cases' })]);
    if (name === 'left') {
      blank();
      const open = tokens[i++], kids = row((x) => x === '\\right');
      i++;
      blank();
      const close = tokens[i++];
      return between(open === '.' ? '' : open.replace('\\', ''), kids, close === '.' ? '' : close.replace('\\', ''));
    }
    if (LARGE[name]) return el('mo', [LARGE[name]], { largeop: 'false', movablelimits: 'false', ...(block ? { class: 'large' } : {}) });
    if (NAMES.has(name)) return el('mi', [name], { class: 'name' });
    if (LETTERS[name]) return el('mi', [LETTERS[name]]);
    if (name === ',' || name === ' ' || name === ';') return el('mspace', [], { width: name === ',' ? '0.17em' : '0.3em' });
    if (name === 'quad' || name === 'qquad') return el('mspace', [], { width: name === 'quad' ? '1em' : '2em' });
    if (SIGNS[name]) return /^[A-Z]$/.test(name) || name === 'infty' ? el('mi', [SIGNS[name]], { class: 'name' }) : el('mo', [SIGNS[name]]);
    throw new Error(`tex: \\${name} isn't known, in ${source}`);
  }
  /** Things with what is above and below them, until end(token) or the end. */
  function row(end) {
    const kids = [];
    for (;;) {
      blank();
      if (i >= tokens.length || end(peek())) return kids;
      let e = atom(), under = null, over = null;
      // A sign and not a minus: at the start, or after another sign, a bracket or a comma.
      const before = kids[kids.length - 1];
      // A space between factors before sin and the like: 2 sin x cos y.
      if (e.getAttribute('class') === 'name' && NAMES.has(e.textContent) && before && !/^(mo|mspace)$/.test(before.localName)) kids.push(el('mspace', [], { width: '0.17em' }));
      if (e.localName === 'mo' && /^[−+±]$/.test(e.textContent) && (!before || (before.localName === 'mo' && !/^[)\]′!|°…⋯]$/.test(before.textContent)) || before.localName === 'mspace')) {
        e.setAttribute('form', 'prefix');
        e.setAttribute('lspace', before && before.localName === 'mo' && !/^[([|{]$/.test(before.textContent) ? '0.1em' : '0');
        e.setAttribute('rspace', '0');
      }
      const limits = e.textContent === 'lim' || e.textContent === 'max' || e.textContent === 'min' || '∑∏'.includes(e.textContent);
      for (blank(); peek() === '^' || peek() === '_' || peek() === "'"; blank()) {
        const t = tokens[i];
        if (t === "'") {
          let primes = '';
          for (; peek() === "'"; i++) primes += '′';
          // The sign is a raised one already, and the browser would raise it once more.
          e = el('mrow', [e, el('mpadded', [el('mo', [primes], { lspace: '0.05em', rspace: '0', class: 'prime' })], { voffset: '-0.28em' })]);
          continue;
        }
        i++;
        if (t === '^') over = over ? el('mrow', [over, group()]) : group();
        else under = group();
      }
      const all = limits && (block || e.localName === 'mi');
      if (under && over) e = el(all ? 'munderover' : 'msubsup', [e, under, over]);
      else if (under) e = el(all ? 'munder' : 'msub', [e, under]);
      else if (over) e = el(all ? 'mover' : 'msup', [e, over]);
      kids.push(e);
      // A space after sin and the like, but none before a bracket.
      if (e.getAttribute('class') === 'name' || e.firstElementChild?.getAttribute('class') === 'name') {
        blank();
        if (i < tokens.length && !end(peek()) && !/^[()\]=+,^_\-]$/.test(peek()) && peek() !== '\\left') kids.push(el('mspace', [], { width: '0.17em' }));
      }
    }
  }
  const e = el('math', row(() => false));
  if (block) e.setAttribute('display', 'block');
  return e;
}

/** The way to another lesson, with [words] in it. host.link says how this page goes there: without a way, only the words. */
function way(key, words) {
  const to = host.link?.(key), inside = rich(words);
  if (!to) return inside;
  const a = make('a', 'way', inside);
  a.setAttribute('href', to.href ?? '#');
  if (to.act) { a.addEventListener('click', (event) => event.preventDefault()); press(a, to.act); }
  return a;
}
/** Words with **strong** parts, $formulas$, `code`, [a:colored] parts and [[links|to other lessons]], as nodes. */
function rich(text) {
  // A number stays on one line with its unit.
  text = String(text).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(?:[kcdmµnMG]?(?:m|g|s|N|J|W|V|A|Ω|Hz|Pa|L|l|mol|K|Wh|eV)|°C|min|h|u)(?![\p{L}\p{Nd}]))/gu, '$1\u00a0');
  const out = document.createDocumentFragment(), marks = /\$([^$]+)\$|\*\*([^*]+)\*\*|\[([a-f]):([^\]]+)\]|`([^`]+)`|\[\[([a-z0-9/-]+)\|([^\]]+)\]\]/g;
  let from = 0;
  for (const m of String(text).matchAll(marks)) {
    out.append(text.slice(from, m.index));
    from = m.index + m[0].length;
    // What comes right after a formula, such as a comma, stays with it.
    const close = m[1] ? /^[.,;:?!)%'"’”]+/.exec(text.slice(from))?.[0] ?? '' : '';
    if (m[1] && close) { const box = make('span', '', tex(m[1]), close); box.style.whiteSpace = 'nowrap'; out.append(box); from += close.length; }
    else if (m[1]) out.append(tex(m[1]));
    else if (m[2]) out.append(make('b', '', rich(m[2])));
    else if (m[5]) out.append(make('code', '', m[5]));
    else if (m[6]) out.append(way(m[6], m[7]));
    else out.append(make('b', `tint ${m[3]}`, rich(m[4])));
  }
  out.append(text.slice(from));
  return out;
}

/** Lines of a program, as they are. */
const program = (lines) => make('pre', 'code', make('code', '', lines.join('\n')));

// ---- The drawing ----

const visuals = {};
/** A drawing of a lesson: make(stage) draws it, and gives { checks: { name: () => true }, solve: { name: () => {} }, stop() }. */
function visual(name, make) { visuals[name] = make; }

/** Something was changed that a lesson shows: the colors, when the theme did. */
const themed = new Set();

/**
 * Sets an axis of a handle to what an arrow key asks for, and draws it with update(). Where a value snaps to a place, one step may not get
 * away from it: then a few more are tried, so that nobody with a keyboard is stuck there. A finger isn't, as it goes as far as it likes.
 */
function arrowTo({ get, set, min, max, step = (max - min) / 100 }, to, update) {
  const from = get(), by = to - from, go = (v) => { set(v); update(); };
  // Not stuck after a jump the other way: an angle that begins again at 0.
  const stuck = () => { const moved = get() - from; return moved * Math.sign(by) < step / 4 && Math.abs(moved) < 8 * step; };
  go(to);
  if (!by || Math.abs(by) > 1.5 * step || !stuck()) return;
  for (let n = 2; n <= 15 && from + n * by >= min && from + n * by <= max; n++) {
    go(from + n * by);
    if (!stuck()) return;
  }
  go(to); // a border, or something that follows slowly
}

class Stage {
  /** [box] is where the drawing goes, and [controls] what changes it. changed() is called when something in it was. */
  constructor(box, controls, changed) {
    Object.assign(this, { box, controls, changed, ends: [], again: [], parts: [], calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
  }

  /** The value of a color of the theme, for a canvas: color('accent'), or color('a') to color('f') for the colors of a lesson. */
  color(name) {
    const own = { a: 'info', b: 'warn', c: 'bad', d: 'good', e: 'accent', f: 'muted' }[name] ?? name;
    return getComputedStyle(document.documentElement).getPropertyValue(`--${own}`).trim() || '#888';
  }

  /** Draws with draw() now, after each change, and when the theme changes. */
  drawn(draw) {
    this.draw = draw;
    themed.add(draw);
    this.ends.push(() => themed.delete(draw));
    draw();
  }

  /** Call after anything changed: it draws again, brings the controls up to date and looks at the task. */
  update() {
    this.draw?.();
    for (const again of this.again) again();
    this.changed();
  }

  /**
   * A drawing of shapes, [width] by [height] units. add('circle', { cx: 10, cy: 10, r: 4, class: 'a area' }, 'text') puts a
   * shape in it; set(shape, { cx: 20 }) changes one; group(attributes) is a place for more, with an add of its own.
   */
  svg(width, height, label) {
    const root = document.createElementNS(SVG, 'svg');
    root.setAttribute('viewBox', `0 0 ${width} ${height}`);
    root.setAttribute('role', 'img');
    if (label) root.setAttribute('aria-label', label);
    this.box.append(root);
    this.view = { width, height, root };
    const set = (e, attributes, text) => {
      for (const [k, v] of Object.entries(attributes ?? {})) {
        if (v === null || v === undefined) e.removeAttribute(k);
        else if (k === 'style' && e.style.display === 'none') { e.setAttribute(k, v); e.style.display = 'none'; } // show(e, false) still counts
        else e.setAttribute(k, typeof v === 'number' ? String(Math.round(v * 100) / 100) : v);
      }
      if (text !== undefined && e.textContent !== String(text)) e.textContent = text;
      return e;
    };
    const into = (parent) => ({
      root: parent,
      add: (tag, attributes, text) => { const e = set(document.createElementNS(SVG, tag), attributes, text); parent.append(e); return e; },
      group: (attributes) => { const g = set(document.createElementNS(SVG, 'g'), attributes); parent.append(g); return into(g); },
      /** An arrow: const a = svg.arrow('c bold'); a.to(x1, y1, x2, y2) puts it, and one shorter than 1 isn't seen. */
      arrow: (className = '') => {
        const line = set(document.createElementNS(SVG, 'path'), { class: className }), head = set(document.createElementNS(SVG, 'path'), { class: `${className} solid` });
        parent.append(line, head);
        const show = (on) => { for (const e of [line, head]) e.style.display = on ? '' : 'none'; };
        show(false);
        return {
          line, head, show,
          to(x1, y1, x2, y2, size = 11) {
            const l = Math.hypot(x2 - x1, y2 - y1), k = Math.min(size, l), [ux, uy] = l ? [(x2 - x1) / l, (y2 - y1) / l] : [0, 0];
            show(l >= 1);
            const p = (along, side) => `${round(x2 - ux * along - uy * side, 1)} ${round(y2 - uy * along + ux * side, 1)}`;
            set(line, { d: `M${round(x1, 1)} ${round(y1, 1)}L${p(k * 0.8, 0)}` });
            set(head, { d: `M${p(0, 0)}L${p(k, k * 0.45)}L${p(k, -k * 0.45)}Z` });
          },
        };
      },
      clear: () => parent.replaceChildren(),
      set,
      show: (e, on) => { (e.root ?? e).style.display = on ? '' : 'none'; },
    });
    return into(root);
  }

  /** A canvas of [width] by [height] units, and its 2D context, sharp on every screen. clear() empties it. */
  canvas(width, height, label) {
    const canvas = make('canvas');
    canvas.setAttribute('role', 'img');
    if (label) canvas.setAttribute('aria-label', label);
    canvas.style.aspectRatio = `${width} / ${height}`;
    this.box.append(canvas);
    this.view = { width, height, root: canvas };
    const g = canvas.getContext('2d');
    const fit = () => {
      const scale = Math.min(devicePixelRatio || 1, 3) * (canvas.clientWidth || width) / width;
      if (Math.abs(canvas.width - width * scale) > 1) [canvas.width, canvas.height] = [Math.round(width * scale), Math.round(height * scale)];
      g.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    };
    fit();
    const watch = new ResizeObserver(() => { fit(); this.draw?.(); });
    watch.observe(canvas);
    this.ends.push(() => watch.disconnect());
    g.clear = () => { fit(); g.clearRect(0, 0, width, height); };
    return g;
  }

  /**
   * A rectangle that a small shader paints, behind the drawing that stage.svg() made: at [x], [y] of it, [width] by [height] units. [code] is GLSL (ES 3.00)
   * with a function `vec3 color(vec2 p)`, which is asked for every pixel: p is its place in the rectangle in the drawing's units, from the top left, y down.
   * [values] are what it can use: a number is a float, a list of 2 to 4 numbers a vec, and a string a color of the theme ('a', 'card', 'text') as a vec3.
   * `px` is the size of a pixel in units, for smooth edges. set({ r: 40 }) changes values and paints again, and code(text) changes the shader.
   */
  shader({ x = 0, y = 0, width = this.view.width, height = this.view.height, code, values = {} }) {
    const { box, view } = this, now = { ...values };
    let canvas, gl, program, gone = false;
    Object.assign(box.style, { position: 'relative', isolation: 'isolate' }); // behind the shapes, and not behind the page
    const kind = (v) => (typeof v === 'number' ? 'float' : `vec${typeof v === 'string' ? 3 : v.length}`);
    const pen = make('canvas').getContext('2d', { willReadFrequently: true });
    const rgb = (name) => { pen.fillStyle = this.color(name); pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
    const build = () => {
      const made = gl.createProgram(), names = Object.entries(now).map(([name, v]) => `uniform ${kind(v)} ${name};`).join(' ');
      for (const [type, text] of [
        [gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }'],
        [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; uniform vec2 size_, units_; uniform float px; out vec4 out_; ${names}\n#line 1\n${code}\nvoid main() { out_ = vec4(color(vec2(gl_FragCoord.x, size_.y - gl_FragCoord.y) * units_ / size_), 1.); }`],
      ]) {
        const part = gl.createShader(type);
        gl.shaderSource(part, text);
        gl.compileShader(part);
        if (!gl.getShaderParameter(part, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`The shader has a mistake: ${gl.getShaderInfoLog(part)}`);
        gl.attachShader(made, part);
        gl.deleteShader(part);
      }
      gl.linkProgram(made);
      if (program) gl.deleteProgram(program);
      program = made;
    };
    const paint = () => {
      if (gone || !gl || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      const all = { ...now, size_: [canvas.width, canvas.height], units_: [width, height], px: width / canvas.width };
      for (const [name, v] of Object.entries(all)) {
        const list = typeof v === 'number' ? [v] : typeof v === 'string' ? rgb(v) : v;
        gl[`uniform${list.length}fv`](gl.getUniformLocation(program, name), list);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const fit = () => {
      const all = box.getBoundingClientRect(), b = view.root.getBoundingClientRect(), part = (v) => `${v * 100}%`;
      if (gone || !all.width || !all.height) return;
      const style = { left: part((b.left - all.left + x / view.width * b.width) / all.width), top: part((b.top - all.top + y / view.height * b.height) / all.height),
        width: part(width / view.width * b.width / all.width), height: part(height / view.height * b.height / all.height) };
      Object.assign(canvas.style, style);
      const scale = Math.min(devicePixelRatio || 1, 2), [w, h] = [canvas.clientWidth, canvas.clientHeight].map((v) => Math.max(1, Math.round(v * scale)));
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      paint();
    };
    const start = () => {
      canvas?.remove();
      program = null;
      canvas = make('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;z-index:-1;border-radius:0;aspect-ratio:auto;max-width:none';
      box.prepend(canvas);
      gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
      if (gl) build();
      canvas.addEventListener('webglcontextlost', () => { if (!gone) setTimeout(() => { if (!gone) { start(); fit(); } }, 300); }, { once: true });
    };
    start();
    if (!gl) this.box.append(make('p', 'muted', 'This browser can\'t run shaders, so their picture is missing here.'));
    fit();
    const watch = new ResizeObserver(fit);
    for (const e of [box, view.root]) watch.observe(e);
    themed.add(paint);
    this.ends.push(() => {
      gone = true;
      watch.disconnect();
      themed.delete(paint);
      gl?.getExtension('WEBGL_lose_context')?.loseContext(); // a page has only a few of these
    });
    return {
      set(next) { Object.assign(now, next); paint(); },
      code(text) {
        const before = code;
        code = text;
        if (gl) try { build(); } catch (e) { code = before; throw e; } // one with a mistake changes nothing
        paint();
      },
    };
  }

  /**
   * Lines of a program in the drawing that stage.svg() made, with numbers in them that a finger pulls sideways, and that arrow keys change. For code that is shown
   * in AGSL, as Android has it, and painted in GLSL by stage.shader(). The lines are a list of rows, and a row a list of texts and numbers: [['float r = ', R, ';']].
   * - number(name, label, color, [min, max, step, px], get, set, say) makes a number. It changes by [step] for each [px] units, and say(value) is how it is written.
   *   It looks the same in the shader under its [name], which is a uniform there, or an expression such as int(count).
   * - still(name, color, get) is a number that is only read, in its color.
   * - write(top, rows, high) draws the rows, the first one around y = [top] and [high] units from each to the next. Call it in draw(). A number has 48 px for a
   *   finger, or all up to the next one over or under it: 58 units between two such rows are 48 px on the narrowest phone.
   * - glsl(rows) is their text for the shader, with the names of GLSL for the types.
   * - pull(film, number, goal) is for the film: a finger pulls a number to [goal].
   */
  code(svg) {
    const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
    const { width, height } = this.view, lines = svg.group(), ruler = lines.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
    const pulls = [], part = (v, of) => `${v / of * 100}%`;
    /** A number gets its handle when it is first drawn. Its touch area is as wide as what is seen of it. */
    const hold = (n) => {
      n.handle = this.handle({
        at: () => n.at ?? [0, 0], way: 'sideways',
        to: (x) => { n.from ??= n.get(); n.set(limit(round(n.from + Math.round((x - n.at[0]) / n.px) * n.step, 4), n.min, n.max)); },
        axes: [{ label: n.label, min: n.min, max: n.max, step: n.step, get: n.get, set: n.set, say: n.text }],
      });
      n.touch = this.parts.at(-1).box;
      Object.assign(n.touch.style, { margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
    };
    return {
      number(name, label, color, [min, max, step, px], get, set, text = (v) => v.toFixed(1)) {
        const n = { name, label, color, min, max, step, px, get, set, text, chars: Math.max(text(min).length, text(max).length) };
        pulls.push(n);
        return n;
      },
      still: (name, color, get, text = (v) => v.toFixed(1)) => ({ name, still: color, get, text }),
      glsl: (rows) => rows.map((row) => row.map((p) => p.name ?? p).join('')).join('\n').replace(/\b(half|float)([234])\b/g, 'vec$2').replace(/\bhalf\b/g, 'float'),
      write: (top, rows, high = 38) => {
        lines.clear();
        for (const n of pulls) { n.on = false; if (!this.held) n.from = null; }
        rows.forEach((row, i) => {
          const y = top + i * high;
          let x = 8;
          for (const p of row) {
            const words = typeof p === 'string' ? p : p.still ? p.text(p.get()) : null;
            if (words !== null) {
              lines.add('text', { x: x + (words.length - words.trimStart().length) * CHAR, y: y + 5, class: p.still, style: p.still ? `${MONO};font-weight:700;fill:var(--c)` : MONO }, words.trim());
              x += words.length * CHAR;
              continue;
            }
            const wide = p.chars * CHAR + 26;
            Object.assign(p, { at: [x + wide / 2, y], wide, on: true });
            lines.add('rect', { x: x + 1, y: y - 15, width: wide - 2, height: 30, rx: 10, class: `${p.color} area` });
            lines.add('path', { d: `M${x + 9} ${y - 3}l-3 3l3 3M${x + wide - 9} ${y - 3}l3 3l-3 3`, class: p.color });
            lines.add('text', { x: x + wide / 2, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` }, p.text(p.get()));
            x += wide;
          }
        });
        const on = pulls.filter((n) => n.on);
        for (const n of pulls) {
          if (n.on && !n.handle) hold(n);
          n.handle?.show(n.on);
          if (!n.on) continue;
          const near = on.filter((m) => m.at[1] !== n.at[1] && Math.abs(m.at[0] - n.at[0]) < (m.wide + n.wide) / 2 - 12).map((m) => Math.abs(m.at[1] - n.at[1]));
          Object.assign(n.touch.style, { width: `max(48px, ${part(n.wide, width)})`, height: near.length ? `min(48px, ${part(Math.min(...near), height)})` : '48px' });
        }
      },
      pull: (film, n, goal) => film.move(n.at, [n.at[0] + (goal - n.get()) / n.step * n.px, n.at[1]], 1.2),
    };
  }

  /** Balls and bars in 3D that a finger turns and two zoom: see solid.js. */
  solid(options) { return solidStage(this, options); }

  /** Where a finger is, in the units of the drawing. */
  place(event) {
    const b = this.view.root.getBoundingClientRect();
    return [(event.clientX - b.left) * this.view.width / b.width, (event.clientY - b.top) * this.view.height / b.height];
  }

  /**
   * What a finger can move here, in the order it was made: parts, for the film (site/film), which moves them from where they are to
   * where solve() puts them. Each has a kind, its element, and get() and set(value) of its numbers: a list with one, or one for each axis of a handle.
   */
  part(kind, box, axes, more) {
    this.parts.push({ kind, box, axes, get: () => axes.map((a) => a.get()), set: (list) => { axes.forEach((a, i) => a.set(list[i])); this.update(); }, ...more });
  }

  /** Calls act(x, y) for a tap on the drawing. */
  tap(act) {
    let from = null;
    this.view.root.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
    this.view.root.addEventListener('pointerup', (e) => {
      if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 12) act(...this.place(e));
      from = null;
    });
  }

  /**
   * A point that a finger moves, anywhere within 24 px of it. The point keeps its distance to the finger, so it can be seen.
   * - at() gives its place, [x, y] in units of the drawing, and to(x, y) takes the finger's.
   * - way: 'sideways' or 'upright' for one that goes only so: a drag the other way scrolls the page.
   * - axes: a slider for each way it moves, for a screen reader and a keyboard: { label, min, max, step, get, set, say }.
   */
  handle({ at, to, way, axes = [] }) {
    const { width, height, root } = this.view, box = make('div', `handle ${way ?? ''}`);
    const inputs = axes.map((axis) => {
      const input = Object.assign(make('input'), { type: 'range', min: axis.min, max: axis.max, step: axis.step ?? 'any' });
      input.setAttribute('aria-label', axis.label);
      input.addEventListener('input', () => arrowTo(axis, Number(input.value), () => this.update()));
      box.append(input);
      return input;
    });
    const again = () => {
      const [x, y] = at();
      box.style.left = `${x / width * 100}%`;
      box.style.top = `${y / height * 100}%`;
      axes.forEach((axis, i) => {
        inputs[i].value = axis.get();
        inputs[i].setAttribute('aria-valuetext', (axis.say ?? say)(axis.get()));
      });
    };
    let finger = null, from, start;
    box.addEventListener('pointerdown', (e) => {
      if (finger !== null) return;
      finger = e.pointerId;
      try { box.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
      // A copy: at() may give the drawing's own list, and to() then changes it.
      [from, start] = [[...at()], [e.clientX, e.clientY]];
      // Two fingers can hold two things: held is over when the last one lets go. A first finger starts anew.
      if (e.isPrimary || !this.fingers) this.fingers = new Set();
      this.fingers.add(finger);
      this.held = true;
    });
    box.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger) return;
      const scale = width / root.getBoundingClientRect().width;
      to(from[0] + (e.clientX - start[0]) * scale, from[1] + (e.clientY - start[1]) * scale);
      this.update();
    });
    for (const end of ['pointerup', 'pointercancel']) {
      box.addEventListener(end, (e) => {
        if (e.pointerId !== finger) return;
        finger = null;
        this.fingers.delete(e.pointerId);
        this.held = this.fingers.size > 0;
        this.update();
      });
    }
    this.box.append(box);
    this.again.push(again);
    again();
    this.part('handle', box, axes, { at });
    return { show: (on) => { box.hidden = !on; } };
  }

  /** A line of values over or under the drawing. words() gives a text for rich(). */
  numbers(words) {
    const line = make('div', 'numbers');
    this.controls.before(line);
    let last = null, tall = 0;
    this.again.push(() => {
      const text = words();
      if (text === last) return;
      last = text;
      line.replaceChildren(...String(text).split(' | ').map((part) => make('span', '', rich(part))));
      // As tall as it has been, so that nothing jumps under a finger.
      tall = Math.max(tall, line.offsetHeight);
      line.style.minHeight = `${tall}px`;
    });
    this.again.at(-1)();
    return line;
  }

  /** A slider: { label, letter, color, min, max, step, get, set, say }. letter is drawn in its color before the label. */
  slider({ label, letter, color = '', min, max, step = 1, get, set, say: words = say }) {
    const id = `s${Stage.count = (Stage.count ?? 0) + 1}`, input = Object.assign(make('input'), { type: 'range', id, min, max, step });
    const out = make('output'), name = make('label', '', make('span', '', letter ? make('b', '', letter) : null, label), out);
    name.htmlFor = out.htmlFor = id;
    const again = () => {
      input.value = get();
      input.style.setProperty('--filled', `${(get() - min) / (max - min) * 100}%`);
      const text = words(get());
      if (out.textContent !== text) out.textContent = text;
      input.setAttribute('aria-valuetext', text);
    };
    input.addEventListener('input', () => { set(Number(input.value)); this.update(); });
    const box = make('div', `slider ${color}`, name, input);
    this.controls.append(box);
    this.part('slider', box, [{ get, set, min, max, step }]);
    this.again.push(again);
    again();
    return { show: (on) => { box.hidden = !on; } };
  }

  /** A number with − and +: { label, color, min, max, step, get, set, say }. */
  stepper({ label, color = '', min = 0, max = 99, step = 1, get, set, say: words = say }) {
    const out = make('output'), by = (n) => () => { set(limit(snap(get() + n, step), min, max)); this.update(); };
    const less = button('−', '', by(-step)), more = button('+', '', by(step));
    less.setAttribute('aria-label', `Less: ${label}`);
    more.setAttribute('aria-label', `More: ${label}`);
    out.setAttribute('aria-live', 'polite');
    const again = () => {
      out.textContent = words(get());
      less.disabled = get() <= min;
      more.disabled = get() >= max;
    };
    const box = make('div', `stepper ${color}`, make('span', 'name', make('b', '', label)), less, out, more);
    this.controls.append(box);
    this.part('stepper', box, [{ get, set, min, max, step }], { less, more });
    this.again.push(again);
    again();
    return { show: (on) => { box.hidden = !on; } };
  }

  /** A few things to choose one of: { label, options: ['Circle', …], get, set }. get and set have the place in the list. */
  choice({ label, options, get, set }) {
    const box = make('div', 'choice');
    box.setAttribute('role', 'group');
    if (label) box.setAttribute('aria-label', label);
    const all = options.map((o, i) => button([rich(o)], '', () => { set(i); this.update(); }));
    box.append(...all);
    this.controls.append(box);
    this.part('choice', box, [{ get, set, min: 0, max: options.length - 1, step: 1 }], { all });
    const again = () => all.forEach((b, i) => { b.classList.toggle('on', get() === i); b.setAttribute('aria-pressed', get() === i); });
    this.again.push(again);
    again();
    return { show: (on) => { box.hidden = !on; } };
  }

  /** Buttons side by side: [['Drop it', () => {}], …]. label can be a function, for one whose words change. */
  buttons(list) {
    const row = make('div', 'row');
    for (const [label, act] of list) {
      const b = button(typeof label === 'function' ? label() : label, '', () => { act(); this.update(); });
      if (typeof label === 'function') this.again.push(() => { const t = label(); if (b.textContent !== t) b.textContent = t; });
      row.append(b);
    }
    this.controls.append(row);
    this.part('buttons', row, [], { all: [...row.children] });
    return { show: (on) => { row.hidden = !on; } };
  }

  /**
   * Calls step(seconds) for each frame while it runs: go() starts it, rest() stops it. It draws nothing at rest, while the
   * drawing is out of sight, or while a finger holds a point of it. Without `go: false` it runs from the start, unless
   * the phone's animations are off.
   */
  motion(step, { go = true, held = true } = {}) {
    let on = go && !this.calm, seen = true, frame = 0, last = 0;
    const next = () => { if (on && seen && !document.hidden && !frame) frame = requestAnimationFrame(run); };
    const run = (now) => {
      frame = 0;
      const passed = last ? Math.min(now - last, 50) / 1000 : 0.016;
      last = now;
      if (!(held && this.held)) step(passed);
      next();
    };
    const watch = new IntersectionObserver((all) => { seen = all.at(-1).isIntersecting; last = 0; next(); });
    watch.observe(this.box);
    const back = () => { last = 0; next(); };
    document.addEventListener('visibilitychange', back);
    this.ends.push(() => { on = false; cancelAnimationFrame(frame); watch.disconnect(); document.removeEventListener('visibilitychange', back); });
    next();
    return { go: () => { on = true; last = 0; next(); }, rest: () => { on = false; }, get on() { return on; } };
  }

  /**
   * Axes in a drawing of shapes. { svg, x: [from, to], y: [from, to], box: [left, top, right, bottom], xName, yName,
   * xStep, yStep, grid, xSay, ySay }. X(x) and Y(y) give a place, xAt and yAt the way back, and
   * curve(f, class), points(list, class), area(f, from, to, class) draw. Each of those gives a shape with redo(…).
   */
  plot({ svg, x, y, box, xName, yName, xStep, yStep, grid = true, xSay = say, ySay = say, numbers = true }) {
    const [left, top, right, bottom] = box ?? [34, 12, this.view.width - 12, this.view.height - 26];
    const X = (v) => left + (v - x[0]) / (x[1] - x[0]) * (right - left), Y = (v) => bottom - (v - y[0]) / (y[1] - y[0]) * (bottom - top);
    const nice = (from, to) => { const raw = (to - from) / 5, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw * 0.99); };
    const base = svg.group(), over = svg.group(), dx = xStep ?? nice(...x), dy = yStep ?? nice(...y);
    const y0 = limit(0, y[0], y[1]), x0 = limit(0, x[0], x[1]);
    const marks = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 1e-6) + 2 }, (_, k) => round((Math.ceil(from / step - 1e-6) + k) * step, 6)).filter((v) => v <= to + 1e-9);
    for (const v of marks(...x, dx)) {
      if (grid) base.add('line', { x1: X(v), x2: X(v), y1: top, y2: bottom, class: 'grid' });
      if (numbers && !(v === 0 && y[0] < 0)) over.add('text', { x: X(v), y: limit(Y(y0) + 16, top + 12, bottom + 16), class: 'middle' }, xSay(v));
    }
    for (const v of marks(...y, dy)) {
      if (grid) base.add('line', { x1: left, x2: right, y1: Y(v), y2: Y(v), class: 'grid' });
      if (numbers && v !== 0) over.add('text', { x: limit(X(x0) - 6, left - 6, right), y: Y(v) + 4, class: 'end' }, ySay(v));
    }
    base.add('line', { x1: left, x2: right, y1: Y(y0), y2: Y(y0), class: 'axis' });
    base.add('line', { x1: X(x0), x2: X(x0), y1: top, y2: bottom, class: 'axis' });
    if (xName) over.add('text', { x: right, y: limit(Y(y0) - 7, top + 12, bottom - 7), class: 'end' }, xName);
    if (yName) over.add('text', { x: X(x0) + 7, y: top + 10 }, yName);
    const clip = `clip${Stage.count = (Stage.count ?? 0) + 1}`;
    const cut = svg.add('clipPath', { id: clip });
    cut.append(svg.add('rect', { x: left, y: top - 1, width: right - left, height: bottom - top + 2 }));
    const inside = svg.group({ 'clip-path': `url(#${clip})` });
    svg.root.append(over.root);
    const far = (v) => limit(v, -1e4, 1e4);
    const path = (f, from = x[0], to = x[1], count = 160) => {
      let d = '', pen = 'M', before = null;
      for (let k = 0; k <= count; k++) {
        const v = from + (to - from) * k / count, w = f(v);
        // A gap where it has no value, or jumps from one end to the other.
        if (!Number.isFinite(w) || (before !== null && Math.abs(w - before) > (y[1] - y[0]) * 3)) { pen = 'M'; before = Number.isFinite(w) ? w : null; if (before === null) continue; }
        d += `${pen}${X(v).toFixed(1)} ${far(Y(w)).toFixed(1)}`;
        [pen, before] = ['L', w];
      }
      return d;
    };
    const shape = (className, d) => {
      const e = inside.add('path', { class: className });
      const redo = (...given) => svg.set(e, { d: d(...given) });
      return { e, redo };
    };
    return {
      X, Y, inside, over, left, top, right, bottom,
      xAt: (px) => x[0] + (px - left) / (right - left) * (x[1] - x[0]), yAt: (py) => y[0] + (bottom - py) / (bottom - top) * (y[1] - y[0]),
      curve(f, className = 'e bold', from, to) { const s = shape(className, (g = f, a = from, b = to) => path(g, a, b)); s.redo(); return s; },
      points(list, className = 'e bold') { const s = shape(className, (l = list) => l.map(([a, b], k) => `${k ? 'L' : 'M'}${X(a).toFixed(1)} ${far(Y(b)).toFixed(1)}`).join('')); s.redo(); return s; },
      area(f, from, to, className = 'e area plain') {
        const s = shape(className, (g = f, a = from, b = to) => (a === b ? '' : `M${X(a)} ${Y(y0)}${path(g, a, b).replace(/^M/, 'L')}L${X(b)} ${Y(y0)}Z`));
        s.redo();
        return s;
      },
    };
  }

  stop() { for (const end of this.ends) end(); }
}

// ---- Questions ----

/** One question in [box]. ended(right) is called once, when it is answered: right is whether the first try was. */
function question(q, box, ended) {
  const verdict = make('p', 'verdict', ''), ask = make('p', 'big', rich(q.ask));
  let tries = 0;
  verdict.hidden = true;
  verdict.setAttribute('aria-live', 'polite');
  const tell = (right, why) => {
    verdict.className = `verdict ${right ? 'd' : 'c'}`;
    verdict.replaceChildren(make('b', '', right ? 'Right. ' : 'Not quite. '), rich(why ?? ''));
    verdict.hidden = false;
    changedHeight();
  };
  if (q.options) {
    const list = make('div', 'options');
    // In the order of the data for the number of options that says so, else in a new one each time.
    const order = q.options.map((_, i) => i);
    if (!q.fixed) for (let i = order.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
    for (const i of order) {
      const b = button([make('span', '', rich(q.options[i]))], '', () => {
        if (list.classList.contains('done') || b.classList.contains('wrong')) return;
        const right = i === q.right, why = Array.isArray(q.why) ? q.why[i] : right ? q.why : q.hint ?? 'Try another one.';
        tries++;
        b.classList.add(right ? 'right' : 'wrong');
        b.append(icon(right ? CHECK : CROSS));
        tell(right, why);
        if (right) { list.classList.add('done'); ended(tries === 1); }
      });
      b.dataset.option = i;
      list.append(b);
    }
    box.append(ask, ...(q.code ? [program(q.code)] : []), list, verdict);
    return;
  }
  // A number: typed on keys of its own.
  let text = '';
  const shown = make('span'), typed = make('div', 'typed', q.before ? make('small', '', rich(q.before)) : null, shown, q.unit ? make('small', '', rich(q.unit)) : null);
  const keys = make('div', 'keys');
  let over = false;
  const show = () => {
    shown.className = text ? '' : 'none';
    shown.textContent = text ? text.replace('-', '−') : '?';
    typed.classList.remove('wrong');
    check.disabled = !/\d/.test(text) || over;
  };
  const type = (k) => () => {
    if (over) return;
    if (k === 'back') text = text.slice(0, -1);
    else if (k === '-') text = text.startsWith('-') ? text.slice(1) : `-${text}`;
    else if (k === '.' ? !text.includes('.') : text.replace(/\D/g, '').length < 9) text += k;
    show();
  };
  const key = (k, words = k, said) => { const b = button(words, '', type(k)); if (said) b.setAttribute('aria-label', said); return b; };
  const check = button('Check', 'check', () => {
    const right = Math.abs(Number(text) - q.number) <= (q.within ?? 1e-9);
    tries++;
    over = right || tries >= 2;
    typed.classList.add(right ? 'right' : 'wrong');
    if (right) tell(true, q.why);
    else if (over) {
      tell(false, '');
      verdict.append(rich(`It is **${say(q.number, 6)}**${q.unit ? ` ${q.unit}` : ''}. ${q.why ?? ''}`));
    } else tell(false, q.hint ?? 'Try once more.');
    if (over) { keys.hidden = true; changedHeight(); ended(right && tries === 1); }
  });
  keys.append(key('7'), key('8'), key('9'), key('back', '⌫', 'Delete'), key('4'), key('5'), key('6'), key('-', '±', 'Minus'),
    key('1'), key('2'), key('3'), check, key('0'), key('.'), make('span'));
  // The empty place goes to the 0, as on a phone's keypad.
  keys.children[12].style.gridColumn = 'span 2';
  keys.lastElementChild.remove();
  typed.setAttribute('aria-live', 'polite');
  show();
  box.append(ask, ...(q.code ? [program(q.code)] : []), typed, keys, verdict);
}

/** The questions of [list] one after another in [box]. ended(results) gets true or false for each. The host hears of none of the first [own]. */
function questions(list, box, foot, ended, own = 0) {
  const results = [];
  const next = () => {
    const at = results.length, page = make('div');
    if (at === list.length) return ended(results);
    foot();
    box.replaceChildren(make('p', 'kicker', `Question ${at + 1} of ${list.length}`), page);
    if (list[at].id) page.dataset.question = list[at].id; // for the tests
    question(list[at], page, (right) => {
      results.push(right);
      if (at >= own) host.answered(list[at], right, results.slice(own));
      foot([at + 1 < list.length ? 'Next question' : 'Continue', next]);
    });
    changedHeight(true);
  };
  next();
}

// ---- A lesson for small children ----

const ARROW = 'M12 20 10.6 18.6 16.2 13H4V11H16.2L10.6 5.4 12 4 20 12Z';
const GRID = 'M4 11V4H11V11ZM4 20V13H11V20ZM13 11V4H20V11ZM13 20V13H20V20Z';
const ASK = 'M12 2A10 10 0 1 0 12 22 10 10 0 0 0 12 2ZM12 20A8 8 0 1 1 12 4 8 8 0 0 1 12 20ZM11 16H13V18H11ZM12 6A4 4 0 0 0 8 10H10A2 2 0 1 1 13.2 11.6C12 12.5 11 13.2 11 15H13C13 14 13.6 13.6 14.4 13A4 4 0 0 0 12 6Z';
const SPEAKER = 'M14 20.72V18.67Q16.25 18 17.63 16.18T19 11.98 17.63 7.78 14 5.28V3.23Q17.1 3.93 19.05 6.36T21 11.98 19.05 17.59 14 20.72ZM3 15V9H7L12 4V20L7 15ZM14 16V7.95Q15.18 8.5 15.84 9.6T16.5 12 15.84 14.36 14 16ZM10 8.85 7.85 11H5V13H7.85L10 15.15Z';
/** A button with a sign in place of words, which are only said: also for stage.buttons([[sign(path, 'Go'), act]]). */
const sign = (path, words) => [icon(path), make('span', 'said', words)];

const SPOKEN = [[/\[\[[a-z0-9/-]+\|([^\]]+)\]\]/g, '$1'], [/\*\*([^*]+)\*\*|`([^`]+)`|\[[a-f]:([^\]]+)\]/g, '$1$2$3'], [/(\d)\s*(?=[½¼¾])/g, '$1 and '], [/½/g, 'a half'], [/¼/g, 'a quarter'], [/¾/g, 'three quarters'],
  [/(\d)\s*[−-]\s*(?=[\d?])|−/g, '$1 minus '], [/\+/g, ' plus '], [/=/g, ' is '], [/×/g, ' times '], [/÷/g, ' divided by '], [/</g, ' is less than '], [/>/g, ' is more than '],
  [/%/g, ' percent'], [/°/g, ' degrees'], [/(^|\s)\?(?=\s|$)/g, '$1what'], [/\s+/g, ' '], [/ (?=[.,:;])/g, '']];
/** A text as a voice says it: without its marks, and with words for its signs. */
const spoken = (text) => SPOKEN.reduce((t, [sign, words]) => t.replace(sign, words), String(text)).trim();
/** What is said when a picture was tapped: the sentence, with the picture's name before it if the sentence doesn't have that already. */
function heard(name, sentence) {
  const words = (t) => spoken(t).toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [], all = new Set(words(sentence));
  return name && words(name).some((w) => !all.has(w) && !/^(an?|the|of|and|with|is|are|o['’]clock)$/.test(w)) ? `${name}. ${sentence}` : sentence;
}

/** The voice of a lesson for small children. The host speaks, this says what and when: see `host`. */
const aloud = {
  /** The sentence that is shown now. */
  now: '', waits: false, touched: false, failed: false,
  say(text) { this.now = spoken(text); this.read(); },
  /** Before the first touch of a page neither a browser nor Kolahal lets it speak: the sentence waits for that. */
  read() {
    const may = this.touched || navigator.userActivation?.hasBeenActive;
    this.waits = !!(this.now && host.canSpeak && host.reading && !may);
    this.failed = false;
    if (!(this.now && host.canSpeak && host.reading && may)) return;
    const text = this.now;
    Promise.resolve(host.speak?.(text)).catch(() => { if (text === this.now) this.failed = true; });
  },
  // A moment later: the same touch may bring the next sentence.
  touch() { this.touched = true; if (this.waits) setTimeout(() => { if (this.waits) this.read(); }); },
  hush() { this.waits = false; host.hush?.(); },
  stop() { this.now = ''; this.hush(); },
  /** The button that turns it on and off. After a sentence that couldn't be read a tap tries again. show() brings it up to date. */
  button() {
    const b = button(sign(SPEAKER, 'Read aloud'), 'speaker', () => { if (!(host.reading && this.failed)) host.reading = !host.reading; show(); if (host.reading) this.read(); else this.hush(); });
    const show = () => { b.hidden = !host.canSpeak; b.classList.toggle('on', !!host.reading); b.setAttribute('aria-pressed', !!host.reading); };
    show();
    return { b, show };
  },
};
/** For the host: canSpeak has changed. */
function voiceChanged() { running?.voice?.(); }

/**
 * The steps of a lesson with "young": true, for those who don't read yet: one short sentence at a time, and everything else is a
 * drawing. A picture is { visual, options, say }: a drawing by its name, and its words for a screen reader. An option is a picture, and a
 * question has options or { pull: picture }, a drawing whose checks.right() says whether the hand is where it should be.
 * hold(drawing) keeps one until the step is left. Gives the steps in their order, as lesson() has them, which also has the rest of what is given.
 */
function youngSteps({ data, body, at, on: forward, go, hold, finish, noQuestions }) {
  let answered = false;
  const draw = (picture, box, changed = () => {}, controls = null) => {
    const stage = new Stage(box, controls, () => changed()), drawn = visuals[picture.visual](stage, picture.options ?? {}) ?? {};
    if (picture.say) stage.view.root.setAttribute('aria-label', picture.say);
    hold(stage, drawn);
    return drawn;
  };
  /** One to move: with a place for its controls. */
  const moved = (picture, changed) => { const box = make('div', 'stage'), controls = make('div', 'controls'); body.append(box, controls); return draw(picture, box, changed, controls); };
  const shown = (picture, className = 'stage shown') => { const box = make('div', className); if (picture) draw(picture, box); if (box.firstChild?.viewBox?.baseVal.width > 180) box.classList.add('wide'); return picture ? box : null; };
  /** Two sentences are on two lines, if they aren't on one. */
  const lines = (words) => words.replace(/([.?]) /g, '$1\n').split('\n').flatMap((s) => [make('span', 'line', rich(s)), ' ']);
  /** The one sentence of a step: say(words, right) changes it, and a voice reads it. name is that of the picture that was tapped for it. */
  const sentence = () => {
    const box = make('div', 'task');
    box.setAttribute('aria-live', 'polite');
    // A tap on it reads it again.
    box.addEventListener('click', () => aloud.read());
    return { box, say(words, right, name) { box.className = `task${right ? ' right' : ''}`; box.replaceChildren(...(right ? [icon(CHECK)] : []), make('p', '', ...lines(words))); aloud.say(heard(name, words)); } };
  };
  const options = (list, act) => {
    const box = make('div', 'options');
    list.forEach((o, i) => {
      const b = button([shown(o, 'stage')], '', () => act(i, b, box));
      b.setAttribute('aria-label', o.say);
      b.dataset.option = i;
      box.append(b);
    });
    return box;
  };
  const question = (q, next) => {
    const words = sentence();
    const over = () => { words.say([q.why].flat()[q.right ?? 0], true, q.options?.[q.right].say); on([sign(ARROW, 'Continue'), next]); };
    words.say(q.ask);
    body.replaceChildren(...[words.box, shown(q.picture)].filter(Boolean));
    at();
    if (q.options) {
      let done = false;
      body.append(options(q.options, (i, b, box) => {
        if (done) return;
        if (i === q.right) {
          done = true;
          b.classList.add('right');
          b.append(icon(CHECK));
          box.classList.add('done');
          return over();
        }
        // What is right is shown at once, and taken with a tap.
        b.classList.add('not');
        box.querySelector(`[data-option="${q.right}"]`).classList.add('this');
        words.say(q.why[i], false, q.options[i].say);
      }));
    } else {
      const drawn = moved(q.pull);
      window.learn = { drawn, data }; // for the tests
      drawn.begin?.('right');
      at([sign(CHECK, 'Check'), () => { if (drawn.checks.right()) over(); else { words.say(q.hint); drawn.show?.(); } }]);
    }
    changedHeight(true);
  };
  /** The button that leads on came up: it is in sight, also on a small phone. */
  const on = (...list) => { at(...list); requestAnimationFrame(() => document.querySelector('.young .foot')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); };
  return [
    { id: 'try', title: 'Try it', show() {
      const words = sentence(), list = data.move.tasks;
      body.append(words.box);
      let now = -1, open = false;
      const next = () => {
        if (++now === list.length) return forward();
        open = false;
        words.say(list[now].ask);
        drawn.begin?.(list[now].check);
        open = true;
        at([sign(ARROW, 'Skip'), next, 'tonal']);
      };
      const drawn = moved({ visual: data.move.visual, options: data.move.options }, () => {
        if (!open || !drawn.checks[list[now].check]()) return;
        open = false;
        words.say(list[now].done, true);
        at([sign(ARROW, 'Continue'), next]);
      });
      next();
      window.learn = { drawn, data }; // for the tests
    } },
    { id: 'name', title: 'What it is called', show() {
      const words = sentence();
      words.say(data.name.text[0]);
      body.append(words.box);
      moved(data.name.picture);
      at([sign(ARROW, 'Continue'), forward]);
    } },
    { id: 'keep', title: 'Remember', show() {
      const words = sentence(), send = (then) => () => host.done(data.id, null, then), asks = host.questions && !answered;
      finish();
      words.say(data.keep);
      body.append(words.box, shown(data.end), make('div', 'more', ...[
        ...(data.more ? [make('h2', '', 'For grown-ups'), make('p', '', rich(data.more))] : []), sources(data), host.questions ? noQuestions() : null].filter(Boolean)));
      at(...[data.next && host.contents ? [sign(GRID, 'Contents'), send('contents'), 'tonal'] : null, asks ? [sign(ASK, 'Check yourself'), () => go('questions'), 'tonal check'] : null,
        data.next ? [sign(ARROW, `Next: ${data.next}`), send('next')] : [sign(CHECK, 'Done'), send('contents')]].filter(Boolean));
    } },
    { id: 'questions', title: 'Questions', offer: true, show() {
      const results = [];
      const next = () => {
        if (results.length === data.questions.length) { answered = true; return go('keep'); }
        question(data.questions[results.length], () => { results.push(true); host.answered(data.questions[results.length - 1], true, results); next(); });
      };
      next();
    } },
  ];
}

// ---- A lesson ----

let running = null;
/** The page's height changed: where the page shows from its top. The host may want to know. */
function changedHeight(top = false) { if (top) host.top?.(); }

/** The question of a lesson that has the field "guess", as the first one of those at its end. Its options stay in their order. */
const opening = (g) => ({ ask: g.ask, code: g.code, options: g.options, right: g.right, why: g.then, fixed: true });

/** The drawing of a lesson with its tasks, one after another, at the end of [body]. ended() is called when the last one is done. Gives { stage, drawn }. */
function moving(data, body, ended) {
  const box = make('div', 'stage'), controls = make('div', 'controls'), task = make('div', 'task');
  const list = data.move.tasks ?? [];
  body.append(make('p', '', rich(data.move.say)), box, controls, task);
  let now = 0, done = false, ready = false;
  const next = () => {
    done = false;
    task.className = 'task';
    task.hidden = !list.length;
    if (!list[now]) return;
    task.replaceChildren(make('div', '', make('p', 'small', `Task ${now + 1} of ${list.length}`), make('p', '', rich(list[now].ask))));
    look();
  };
  const look = () => {
    if (!ready || done || !list[now] || !drawn.checks[list[now].check]()) return;
    done = true;
    const last = now + 1 === list.length;
    task.className = 'task right';
    task.replaceChildren(make('div', '', make('p', '', rich(list[now].done))));
    if (!last) task.append(button('Next task', 'tonal', () => { now++; next(); }));
    else ended();
  };
  task.setAttribute('aria-live', 'polite');
  const stage = new Stage(box, controls, () => look()), drawn = visuals[data.move.visual](stage, data.move.options ?? {}) ?? {};
  ready = true;
  next();
  window.learn = { stage, drawn, data }; // for the tests
  return { stage, drawn };
}

/** What it is: the words and the formula for what the drawing shows, then the words it explains and the small print. */
function explained({ name: n }) {
  const list = make('dl', 'terms');
  for (const [t, d] of n.terms ?? []) list.append(make('dt', '', rich(t)), make('dd', '', rich(d)));
  return {
    what: [...n.text.map((p) => make('p', '', rich(p))), ...[n.formula ?? []].flat().map((f) => make('div', 'formula', tex(f, true))), ...(n.code ? [program(n.code)] : [])],
    more: [...(n.terms ? [list] : []), ...(n.more ?? []).map((p) => make('p', '', rich(p)))],
  };
}
/** Where the facts of a lesson can be looked up, or null. */
const sources = (data) => (data.sources?.length ? make('div', 'sources', make('h2', '', 'Sources'), ...data.sources.map((s) => make('p', '', rich(s)))) : null);

/**
 * Shows the lesson [data] in #lesson. host is told about it: see there. First the drawing, then what it is, then what to remember: there
 * the lesson is done. Its questions are an offer after that. Without questions (host.questions) there is no offer, and where a page may be
 * as tall as it likes (host.whole) the lesson is one page, to look things up in.
 * [start] is the step to begin with, for one who comes back to it: what running.at() gave. Without it, the first.
 */
function lesson(data, start) {
  running?.stop();
  const root = document.getElementById('lesson'), bars = make('div'), body = make('div', 'words'), foot = make('div', 'foot');
  const whole = !host.questions && host.whole && !data.young;
  bars.id = 'steps';
  bars.setAttribute('role', 'group');
  bars.setAttribute('aria-label', 'Steps');
  root.replaceChildren(...(whole ? [] : [bars, make('p', 'kicker', '')]), body, foot);
  const kicker = root.children[1], speaker = data.young ? aloud.button() : null;
  if (speaker) { const top = make('div', 'steps'); bars.replaceWith(top); top.append(bars, speaker.b); }
  // Where the lesson is, and how far it has been, as places in `steps`.
  let step = 0, been = 0, results = null, stage = null, drawn = null, over = false;
  /** The button at the foot: [words, act]. Without one, none: something else goes on. */
  const at = (...list) => {
    foot.replaceChildren(...list.map(([words, act, className]) => button(words, className ?? '', act)));
    foot.hidden = !list.length;
  };
  const leave = () => {
    stage?.stop();
    drawn?.stop?.();
    stage = drawn = null;
    for (const one of held.splice(0)) one.stop?.();
    if (speaker) aloud.stop();
  };
  running = { stop: leave, voice() { speaker?.show(); if (speaker) aloud.read(); } };
  /** The lesson is done. The host hears it once. */
  const finish = () => { if (!over) { over = true; host.finished(data.id); } };
  /** The small control that turns the questions of all lessons off. */
  const noQuestions = () => {
    const b = button("Don't show questions", 'quiet', () => {
      host.noQuestions();
      foot.querySelector('.check')?.remove();
      (b.closest('.offer') ?? b).replaceWith(make('p', 'small', host.switch));
      changedHeight();
    });
    return b;
  };
  const send = (then) => () => { finish(); host.done(data.id, results, then); };
  const end = () => at(...[data.next && host.contents ? ['Contents', send('contents'), 'tonal'] : null, [data.next ? `Next: ${data.next}` : 'Done', send(data.next ? 'next' : 'contents')]].filter(Boolean));

  root.classList.toggle('young', !!data.young);
  const held = [];
  if (whole) {
    ({ stage, drawn } = moving(data, body, () => {}));
    const { what, more } = explained(data);
    body.append(...[...what, make('div', 'kept', make('h2', '', 'Remember'), make('p', 'keep', rich(data.keep))), ...more, sources(data)].filter(Boolean));
    end();
    changedHeight(true);
    return running;
  }
  // The steps in their order: { id, title, show }. None knows the one after it: on() goes there. Only go(id) names one. One with offer has no bar.
  const steps = data.young ? youngSteps({ data, body, at, on, go, finish, noQuestions, hold: (stage, drawn) => held.push(stage, drawn) }) : [
    { id: 'try', title: 'Try it', show() {
      at(['Continue', on, data.move.tasks?.length ? 'tonal' : '']);
      ({ stage, drawn } = moving(data, body, () => at(['Continue', on])));
    } },
    { id: 'name', title: 'What it is', show() {
      const { what, more } = explained(data);
      body.append(...what, ...more);
      at(['Continue', on]);
    } },
    // What to keep. The lesson is done here. The sources are here and not with what they are for: that step has no room left in a card of Kolahal.
    { id: 'keep', title: 'Remember', show() {
      finish();
      body.append(make('p', 'keep', rich(data.keep)));
      if (results) body.append(make('p', 'small', `${results.filter(Boolean).length} of ${results.length} right at the first try. ${host.later ?? ''}`));
      if (host.questions) body.append(make('div', 'offer', ...(results ? [] : [button('Check yourself', 'tonal', () => go('questions'))]), noQuestions()));
      body.append(...[sources(data)].filter(Boolean));
      end();
    } },
    { id: 'questions', title: 'Questions', offer: true, show() {
      const box = make('div'), own = data.guess ? [opening(data.guess)] : [];
      body.append(box);
      kicker.hidden = true;
      questions([...own, ...data.questions], box, (next) => at(...(next ? [next] : [])), (r) => { results = r; go('keep'); }, own.length);
    } },
  ];
  const buttons = steps.filter((s) => !s.offer).map(({ id, title }, i) => {
    const b = button('', '', () => { if (i <= been && i !== step) go(id); });
    b.setAttribute('aria-label', `Step ${i + 1}: ${title}`);
    bars.append(b);
    return b;
  });
  function on() { go(steps[step + 1].id); }
  function go(id) {
    const i = steps.findIndex((s) => s.id === id);
    leave();
    [step, been] = [i, Math.max(been, i)];
    buttons.forEach((b, k) => { b.className = k === step ? 'now' : k <= been ? 'been' : ''; b.disabled = k > been; if (k === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    kicker.hidden = !!data.young;
    kicker.textContent = steps[i].title;
    body.replaceChildren();
    steps[i].show();
    changedHeight(true);
  }
  running.go = go;
  running.at = () => (steps[step].offer ? 'keep' : steps[step].id);
  go(steps.some((s) => s.id === start && !s.offer) ? start : steps[0].id);
  return running;
}

/** A row of questions without a lesson: a review, or practice. [data] is { title, questions: [{ id, … }], end }. */
function practice(data) {
  running?.stop();
  const root = document.getElementById('lesson'), body = make('div', 'words'), foot = make('div', 'foot');
  running = { stop() {} };
  root.replaceChildren(body, foot);
  root.classList.remove('young');
  const at = (...list) => { foot.replaceChildren(...list.map(([w, act]) => button(w, '', act))); foot.hidden = !list.length; };
  const box = make('div');
  body.append(box);
  questions(data.questions, box, (next) => at(...(next ? [next] : [])), (results) => {
    const right = results.filter(Boolean).length;
    box.replaceChildren(make('p', 'keep', `${right} of ${results.length} right at the first try.`), make('p', 'small', data.end ?? ''));
    at(['Done', () => host.practiced(data.questions.map((q) => q.id), results)]);
    changedHeight(true);
  });
}

// ---- The page around it ----

/**
 * What the page around a lesson does. Kolahal's (lesson.html) and the website's (site/) each set these:
 * - finished(id): the lesson came to its end, or a person went on from it: it counts as done. Questions may still follow.
 * - done(id, results, then): a button leads away from the lesson. then is 'next' or 'contents'.
 * - questions: whether lessons ask anything. whole: whether a lesson without questions is one page. Both are read when a lesson is shown.
 * - noQuestions(): the person turned the questions off, and the host keeps that. switch: what is said then, with the place to turn them on again.
 * - practiced(ids, results): a practice ended.
 * - answered(question, right, results): one question was answered, with all results up to here. For those who leave before the end. The one that
 *   was the lesson's "guess" isn't told: nothing is kept of it.
 * - top(): show the page from its top. later: what is said after the results. contents: whether the end has a button for them.
 * - canSpeak: whether there is a voice. Without one a lesson has no button for it. voiceChanged() tells the lesson that it is another now.
 * - speak(text), hush(): reads a plain English text aloud, in place of the one before, and stops. Nothing may be sent anywhere for it.
 *   speak may give a promise. When it is rejected, nothing was heard, and the next tap on the button tries again.
 * - link(key): how this page goes to the lesson of a link in a text, "subject/chapter/lesson": { href }, or { act } for a tap. Without it a link is only its words.
 * - reading: whether the person has turned the voice on. The lesson sets it, and the host may keep it.
 */
const host = { finished() {}, done() {}, practiced() {}, answered() {}, noQuestions() { host.questions = false; }, questions: true, whole: false, switch: 'Questions are off.', contents: true, later: '', canSpeak: false, reading: false };

/** How far [color] stands out from [card], as WCAG counts it: 1 to 21. Words need 4.5. Both are [r, g, b], 0 to 255. */
function contrast(color, card) {
  const light = (c) => c.reduce((sum, v, i) => sum + [.2126, .7152, .0722][i] * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0);
  const [a, b] = [light(color), light(card)].sort((x, y) => y - x);
  return (a + .05) / (b + .05);
}

/** [color] with as much of the text's color as it needs to be read on [card], and no more. */
function legible(color, card, text) {
  for (let part = 0; part < 1; part += .05) {
    const mixed = color.map((v, i) => Math.round(v + (text[i] - v) * part));
    if (contrast(mixed, card) >= 4.5) return mixed;
  }
  return text;
}

/** A theme of Kolahal's can have colors that are fine for a line and too dark, or too light, for words. In a lesson a thing has one color in both. */
function readable() {
  const root = document.documentElement, names = ['good', 'warn', 'bad', 'info', 'accent', 'muted'];
  for (const name of names) root.style.removeProperty(`--${name}`);
  const css = getComputedStyle(root), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (name) => { pen.fillStyle = css.getPropertyValue(`--${name}`).trim(); pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const card = rgb('card'), text = rgb('text'), all = names.map((name) => [name, rgb(name)]);
  for (const [name, color] of all) if (contrast(color, card) < 4.5) root.style.setProperty(`--${name}`, `rgb(${legible(color, card, text).join(' ')})`);
}

/** The theme changed: every drawing that has colors of its own draws again. */
const recolor = () => { readable(); for (const draw of themed) draw(); };
if (typeof document !== 'undefined') {
  readable();
  for (const type of ['pointerup', 'keydown']) document.addEventListener(type, () => aloud.touch(), true);
  new MutationObserver(recolor).observe(document.head, { childList: true, characterData: true, subtree: true });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);
}
