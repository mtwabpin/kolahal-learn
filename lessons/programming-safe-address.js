// Three messages with an address each. A window goes over the address from its right end, to the two parts that say whose site it is. Odd lines are marked by a tap.
visual('programming-safe-address', (stage) => {
  const W = 360, H = 326, LINE = 36, TOP = 30, TAPE = 212, CHAR = 8.3;
  // parts: the address cut at each dot and slash. owner: where the window has to end. lines: [text, what is odd about it, or nothing].
  const MAILS = [
    { parts: ['library', '.', 'example', '/', 'pickup', '/', '4417'], owner: 1, lines: [['From: desk@library.example'], ['Hello Kim,'], ['your book is here. Pick it up by Friday.'], ['Where it waits for you:']] },
    { parts: ['library', '.', 'example', '.', 'card-desk', '.', 'example'], owner: 3, lines: [['From: help@card-desk.example', 'not the library\'s address'], ['Dear reader,', 'they don\'t know your name'], ['your card ends in 1 hour!', 'hurry, so that you don\'t think'], ['Confirm your password here:', 'the real one won\'t ask by message']] },
    { parts: ['card-desk', '.', 'example', '/', 'library', '.', 'example'], owner: 1, lines: [['From: unknown number', 'you can\'t tell who it is'], ['Hi, we are your library.'], ['You won! Only today.', 'a prize, and hurry'], ['Log in with your password:', 'the real one won\'t ask by message']] },
  ];
  let mail = 0, at = 3, pull = null, marked = MAILS.map(() => new Set()), last = -1;
  const found = MAILS.map(() => false);
  const names = (m) => m.parts.filter((_, k) => k % 2 === 0);
  /** Where part [k] of an address begins and ends. The address ends at the right edge, where the reading begins. */
  const spans = (m) => { const all = m.parts.join('').length; let x = (W - all * CHAR) / 2; return m.parts.map((p) => { const from = x; x += p.length * CHAR; return [from, x]; }); };
  /** The window when it ends at name [k]: that name and the one before it. */
  const box = (m, k) => { const s = spans(m); return [s[2 * k - 2][0], s[2 * k][1]]; };
  const middle = (m, k) => { const [a, b] = box(m, k); return (a + b) / 2; };
  const inside = (m, k) => m.parts.slice(2 * k - 2, 2 * k + 1).join('');
  /** What the window says about the name in it. */
  function verdict(m, k) {
    if (k === m.owner) return [`This site belongs to ${inside(m, k)}.`, 'd'];
    const slash = m.parts.indexOf('/') < 0 ? 99 : m.parts.indexOf('/');
    if (2 * k > slash) return ['After the first / comes only a page.', ''];
    return ['The name goes on to the right of this.', ''];
  }
  const svg = stage.svg(W, H, 'A message with an address, and a window that is pulled along the address');
  stage.view.root.setAttribute('role', 'group'); // the lines are buttons
  const shapes = svg.group();
  const keys = [0, 1, 2, 3].map((k) => {
    const e = svg.add('rect', { x: 8, y: TOP + k * LINE, width: W - 16, height: LINE, rx: 8, class: 'plain', role: 'button', tabindex: 0, style: 'fill:transparent;pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); mark(k); stage.update(); } });
    return e;
  });
  function mark(k) { const set = marked[mail]; last = k; if (set.has(k)) { set.delete(k); last = -1; } else if (MAILS[mail].lines[k][1]) set.add(k); }
  stage.tap((x, y) => { const k = Math.floor((y - TOP) / LINE); if (k >= 0 && k < 4) { mark(k); stage.update(); } });
  const open = (i) => { mail = i; at = names(MAILS[i]).length - 1; last = -1; pull = null; };
  function draw() {
    const m = MAILS[mail], [a, b] = box(m, at), x = pull ?? (a + b) / 2, s = spans(m);
    if (!stage.held) { pull = null; if (at === m.owner) found[mail] = true; }
    shapes.clear();
    shapes.add('rect', { x: 4, y: 4, width: W - 8, height: TOP + 4 * LINE, rx: 16, class: 'f' });
    shapes.add('text', { x: 18, y: 24 }, 'Message');
    m.lines.forEach(([text, odd], k) => {
      const y = TOP + k * LINE, on = marked[mail].has(k);
      if (on) shapes.add('rect', { x: 10, y: y + 1, width: W - 20, height: LINE - 2, rx: 8, class: 'c area plain' });
      shapes.add('text', { x: 18, y: y + (on ? 15 : 23), style: 'fill:var(--text);font-size:14px;stroke:none' }, text);
      if (on) shapes.add('text', { x: 18, y: y + 30, class: 'c', style: 'stroke:none' }, odd);
      else if (last === k) shapes.add('text', { x: W - 18, y: y + 23, class: 'end' }, 'nothing odd');
      svg.set(keys[k], { 'aria-label': `Mark: ${text}`, 'aria-pressed': on });
    });
    // The address, and the window on it.
    const good = at === m.owner && !stage.held;
    shapes.add('rect', { x: a - 3, y: TAPE - 19, width: b - a + 6, height: 38, rx: 10, class: `${good ? 'd' : 'e'} area bold` });
    m.parts.forEach((p, k) => shapes.add('text', { x: s[k][0], y: TAPE + 5, textLength: p.length * CHAR, style: `font-family:var(--mono);font-size:13.5px;stroke:none;fill:var(${k >= 2 * at - 2 && k <= 2 * at ? '--text' : '--muted'})` }, p));
    shapes.add('line', { x1: x, x2: x, y1: TAPE + 19, y2: TAPE + 36, class: 'e bold' });
    shapes.add('circle', { cx: x, cy: TAPE + 48, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: TAPE + 48, r: 8, class: 'e grip' });
    const [text, color] = verdict(m, at);
    shapes.add('text', { x: W / 2, y: 300, class: `middle strong ${color}`, style: 'stroke:none' }, text);
  }
  stage.drawn(draw);
  const near = (x) => { const m = MAILS[mail]; return names(m).map((_, k) => k).slice(1).reduce((best, k) => (Math.abs(middle(m, k) - x) < Math.abs(middle(m, best) - x) ? k : best), 1); };
  stage.handle({ at: () => [pull ?? middle(MAILS[mail], at), TAPE + 48], way: 'sideways', to: (x) => { pull = limit(x, 30, W - 30); at = near(pull); },
    axes: [{ label: 'Place of the window on the address', min: 1, max: 3, step: 1, get: () => at, set: (v) => { at = limit(Math.round(v), 1, names(MAILS[mail]).length - 1); }, say: (v) => inside(MAILS[mail], limit(Math.round(v), 1, names(MAILS[mail]).length - 1)) }] });
  stage.choice({ label: 'Message', options: ['No. 1', 'No. 2', 'No. 3'], get: () => mail, set: open });
  const all = (i) => marked[i].size === MAILS[i].lines.filter(([, odd]) => odd).length;
  const set = (i) => () => { if (mail !== i) open(i); at = MAILS[i].owner; stage.update(); };
  const ready = (i) => mail === i && !stage.held && at === MAILS[i].owner && found[i];
  return {
    checks: { real: () => ready(0), front: () => ready(1), odd: () => mail === 2 && all(2) },
    solve: { real: set(0), front: set(1), odd: () => { if (mail !== 2) open(2); marked[2] = new Set([0, 2, 3]); stage.update(); } },
    film: { odd: async (film) => { await film.press('No. 3', 0.5); for (const k of [0, 2, 3]) if (!marked[2].has(k)) await film.tap(150, TOP + (k + 0.5) * LINE); } },
  };
});
