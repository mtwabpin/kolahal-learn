// The next word: a machine that has read six sentences counts what came after each word, and goes on from there. Sentences can be taken away from it.
visual('programming-ml-next-word', (stage) => {
  const W = 360, H = 326, ROW = 24, TOP = 4, LINE = 176, BARS = 192, BAR = 33;
  const TEXTS = ['the dog is loud', 'the dog is loud', 'the cat is quiet', 'the dog runs to the park', 'the cat sleeps in the sun', 'the park is quiet'].map((s) => [...s.split(' '), '.']);
  let on = TEXTS.map(() => true), chain = ['the'], lot = 7;
  const now = () => chain.at(-1), ended = () => now() === '.';
  /** What came after the last word in the sentences that are left: [[word, how often]], the most often first. */
  function next() {
    const seen = new Map();
    TEXTS.forEach((t, i) => { if (on[i]) t.forEach((w, k) => { if (w === now() && k + 1 < t.length) seen.set(t[k + 1], (seen.get(t[k + 1]) ?? 0) + 1); }); });
    return [...seen].sort((a, b) => b[1] - a[1]);
  }
  const total = () => next().reduce((s, [, n]) => s + n, 0);
  const take = (word) => { if (word && !ended()) chain.push(word); };
  /** The end of what is written, as much as fits on one line. */
  function tail() { const list = join(chain); let from = 0; while (list.slice(from).join('').length > 32) from++; return [...(from ? [['… ', '']] : []), ...list.map((w, i) => [i === from ? w.trim() : w, i === chain.length - 1 && !ended() ? 'a' : '']).slice(from)]; }
  const known = () => TEXTS.some((t, i) => on[i] && t.join(' ') === chain.join(' '));
  /** Draws a word by lot: one that came up twice as often is taken twice as often. The lots are the same each time. */
  function draw1() { lot = (lot * 16807) % 2147483647; let n = lot % total(); for (const [w, c] of next()) { if (n < c) return w; n -= c; } }
  function write() { if (ended()) chain = ['the']; for (let k = 0; k < 14 && !ended() && total(); k++) take(draw1()); }

  const svg = stage.svg(W, H, 'Six sentences, the sentence that is being written, and a bar for each word that can come next');
  const shapes = svg.group();
  const words = (x, y, list, more = '') => {
    const t = shapes.add('text', { x, y, style: `stroke:none;fill:var(--text);white-space:pre;font-size:15px;${more}` });
    for (const [w, c] of list) t.append(shapes.add('tspan', { class: c, style: c ? 'fill:var(--c);font-weight:700' : null }, w));
  };
  const join = (list) => list.map((w, i) => (i && w !== '.' ? ' ' : '') + w);
  stage.drawn(() => {
    shapes.clear();
    TEXTS.forEach((t, i) => {
      const y = TOP + i * ROW, parts = join(t);
      shapes.add('rect', { x: 6, y: y + 4, width: 16, height: 16, rx: 5, class: on[i] ? 'e solid' : 'f' });
      if (on[i]) shapes.add('path', { d: `M10 ${y + 12}l3 3.5l5.5 -7`, style: 'stroke:var(--card);stroke-width:2.2' });
      words(32, y + 17, t.map((w, k) => [parts[k], !on[i] ? '' : w === now() && !ended() ? 'a' : k && t[k - 1] === now() ? 'b' : '']), on[i] ? '' : 'opacity:.4');
    });
    shapes.add('line', { x1: 6, x2: W - 6, y1: LINE - 24, y2: LINE - 24, class: 'grid' });
    words(6, LINE - 2, [...tail(), ...(ended() ? [] : [[' …', '']])], 'font-size:18px;font-weight:600');
    const list = next(), all = total();
    if (ended()) words(6, BARS + 24, [[known() ? 'This sentence is one of the examples.' : 'No example says this.', known() ? '' : 'e']]);
    else if (!all) words(6, BARS + 24, [['Nothing to go by: no example has this word.', '']], 'font-size:14px');
    else list.forEach(([w, n], i) => {
      const y = BARS + i * BAR;
      shapes.add('rect', { x: 6, y: y + 2, width: W - 12, height: BAR - 5, rx: 8, class: 'grid' });
      shapes.add('rect', { x: 6, y: y + 2, width: (W - 12) * n / all, height: BAR - 5, rx: 8, class: 'b area' });
      words(16, y + 21, [[w === '.' ? '. (the end)' : w, '']], 'font-weight:600');
      shapes.add('text', { x: W - 16, y: y + 21, class: 'end', style: 'stroke:none;fill:var(--text)' }, `${n} of ${all}`);
    });
  });
  // What can be tapped: the sentences, and the words that can come next.
  const flip = (i) => { on[i] = !on[i]; };
  const zone = (at, act) => {
    const e = svg.add('rect', { ...at, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); act(); stage.update(); } });
    return e;
  };
  const boxes = TEXTS.map((t, i) => zone({ x: 0, y: TOP + i * ROW, width: 250, height: ROW, 'aria-label': `Example: ${join(t).join('')}` }, () => flip(i)));
  const picks = [0, 1, 2, 3].map((i) => zone({ x: 4, y: BARS + i * BAR, width: W - 8, height: BAR }, () => take(next()[i]?.[0])));
  const again = () => {
    boxes.forEach((e, i) => e.setAttribute('aria-pressed', on[i]));
    picks.forEach((e, i) => { const w = !ended() && next()[i]; svg.show(e, !!w); if (w) e.setAttribute('aria-label', `Go on with ${w[0]}, ${w[1]} of ${total()}`); });
  };
  stage.again.push(again);
  again();
  stage.tap((x, y) => {
    if (y < TOP + TEXTS.length * ROW) flip(limit(Math.floor((y - TOP) / ROW), 0, TEXTS.length - 1));
    else if (y >= BARS && !ended()) take(next()[Math.floor((y - BARS) / BAR)]?.[0]);
    stage.update();
  });
  stage.buttons([['Start over', () => { chain = ['the']; }], ['Let it write', write]]);
  const only = () => { const l = next(); return chain.join(' ') === 'the dog is' && l.length === 1 && l[0][0] === 'loud'; };
  const put = (list, off = []) => () => { chain = list.split(' '); on = TEXTS.map((_, i) => !off.includes(i)); stage.update(); };
  const pick = async (film, word) => { const i = next().findIndex(([w]) => w === word); await film.tap(120, BARS + i * BAR + 16); await film.wait(0.4); };
  return {
    checks: { unsaid: () => ended() && !known() && on.every(Boolean), loud: only },
    solve: { unsaid: put('the dog is quiet .'), loud: put('the dog is', [2, 5]) },
    film: {
      unsaid: async (film) => { for (const w of ['dog', 'is', 'quiet', '.']) await pick(film, w); },
      loud: async (film) => { await film.press('Start over'); await pick(film, 'dog'); await pick(film, 'is'); await film.tap(80, TOP + 2.5 * ROW); await film.wait(0.4); await film.tap(80, TOP + 5.5 * ROW); },
    },
  };
});
