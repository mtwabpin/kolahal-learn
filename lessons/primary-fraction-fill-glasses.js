// How often does a fraction fit? A jug of 2 liters is moved along a row of glasses, and fills one after another until it is empty.
visual('primary-fraction-fill-glasses', (stage) => {
  // The jug is 56 wide and a glass 26, and both are as deep: so the water in the jug is as much as that in the glasses.
  const SIZES = [2, 3, 4], COUNT = 9, GLASS = 26, JUG = 56, QUARTER = 34, FULL = 8 * QUARTER * GLASS / JUG, JUG_FOOT = 142, FOOT = 236, FIRST = 66, STEP = 31;
  const X = (k) => (k < 0 ? 31 : FIRST + k * STEP), high = () => QUARTER * 4 / SIZES[size], most = () => 2 * SIZES[size];
  let size = 0, at = -1, full = 0, shown = 0; // the glass under the jug, how many it has filled, and how many of them are seen so far
  function go(k) { at = limit(Math.round(k), -1, COUNT - 1); full = Math.min(most(), Math.max(full, at + 1)); }
  const again = () => { at = -1; full = 0; shown = 0; };

  const svg = stage.svg(360, 262, 'A jug with 2 liters of water over a row of glasses');
  const g = svg.group(), grip = svg.group({ class: 'e' });
  grip.add('circle', { r: 14, class: 'halo' });
  grip.add('circle', { r: 8, class: 'grip' });
  function draw() {
    if (stage.calm) shown = full;
    g.clear();
    const x = X(at), top = JUG_FOOT - FULL, left = (most() - shown) / most() * FULL, h = high(), filling = shown < full;
    // The water, then the jug with a line for each liter.
    if (left > 0.5) g.add('rect', { x: x - JUG / 2, y: JUG_FOOT - left, width: JUG, height: left, class: 'a area plain', style: 'fill-opacity:.5' });
    g.add('path', { d: `M${x - JUG / 2} ${top - 8}V${JUG_FOOT - 4}q0 4 4 4h${JUG / 2 - 9}v9h10v-9h${JUG / 2 - 9}q4 0 4 -4V${top - 8}`, class: 'bold', style: 'stroke:var(--text)' });
    g.add('path', { d: `M${x + JUG / 2} ${top + 26}h5q8 0 8 8v44q0 8 -8 8h-5`, class: 'bold', style: 'stroke:var(--text)' });
    for (const l of [1, 2]) { const y = JUG_FOOT - FULL * l / 2; g.add('line', { x1: x - JUG / 2, x2: x - JUG / 2 + 12, y1: y, y2: y, style: 'stroke:var(--text)' }); g.add('text', { x: x - JUG / 2 + 15, y: y + (l === 2 ? 14 : 5), class: 'strong', style: 'font-size:13px' }, `${l} L`); }
    for (let k = 0; k < COUNT; k++) {
      const c = X(k), part = limit(shown - k, 0, 1);
      if (part > 0) g.add('rect', { x: c - GLASS / 2, y: FOOT - h * part, width: GLASS, height: h * part, class: 'a area plain', style: 'fill-opacity:.5' });
      g.add('path', { d: `M${c - GLASS / 2} ${FOOT - h - 4}V${FOOT}h${GLASS}V${FOOT - h - 4}`, class: 'b bold' });
      if (k < Math.floor(shown + 1e-6)) g.add('text', { x: c, y: FOOT + 19, class: 'strong middle' }, k + 1);
    }
    if (filling && at >= 0) { const k = Math.floor(shown), y = FOOT - h * limit(shown - Math.min(k, at), 0, 1); g.add('line', { x1: x, x2: x, y1: JUG_FOOT + 10, y2: y, class: 'a heavy' }); }
    grip.root.setAttribute('transform', `translate(${x} 118)`);
  }
  const run = stage.motion((s) => { shown = Math.min(full, shown + s * Math.max(3, (full - shown) * 4)); draw(); if (shown === full) run.rest(); }, { go: false, held: false });
  stage.drawn(() => { draw(); if (!stage.calm && shown < full) run.go(); });
  const line = stage.numbers(() => `$2 \\div \\b{\\frac{1}{${SIZES[size]}}}$ ${full === most() ? `$= ${full}$` : ''} | ${full === most() ? 'The jug is empty' : full === 1 ? '1 glass is full' : `${full} glasses are full`}`);
  line.style.cssText += 'font-size:20px;line-height:48px;column-gap:20px';
  stage.handle({ at: () => [X(at), 118], to: (x) => go((x - FIRST) / STEP), way: 'sideways',
    axes: [{ label: 'The jug, along the glasses', min: -1, max: COUNT - 1, step: 1, get: () => at, set: go, say: () => `${full} glasses are full` }] });
  // The whole jug can be pulled too, at its handle for example. It is no part of its own for the film.
  stage.handle({ at: () => [X(at) + 7, 78], to: (x) => go((x - 7 - FIRST) / STEP), way: 'sideways' });
  Object.assign(stage.parts.pop().box.style, { width: '23%', height: '50%', margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
  stage.choice({ label: 'The glasses', options: SIZES.map((n) => `$\\frac{1}{${n}}$ liter`), get: () => size, set: (i) => { if (i !== size) { size = i; again(); } } });
  stage.buttons([['Fill the jug again', again]]);
  const set = (i) => () => { size = i; again(); go(most() - 1); stage.update(); };
  return {
    checks: { halves: () => size === 0 && full === 4, quarters: () => size === 2 && full === 8, six: () => size === 1 && full === 6 },
    solve: { halves: set(0), quarters: set(2), six: set(1) },
  };
});
