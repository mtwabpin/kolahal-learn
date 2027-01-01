// Gaps between numbers: a toy number with three binary digits and a point that floats. On the ruler are all numbers it can be, and the gaps double.
visual('programming-number-gaps', (stage) => {
  const W = 360, H = 292, LEFT = 14, UNIT = 11.6, RULER = 84, MOST = 28, INK = 'stroke:none;fill:var(--text)', MONO = `font-family:var(--mono);font-variant-ligatures:none;${INK}`;
  const PLACES = [16, 8, 4, 2, 1, 0.5, 0.25], SAYS = ['16', '8', '4', '2', '1', '½', '¼'], CELL = 46, GRID = 20, TILES = 172;
  let value = 3, stuck = null, moved = null; // moved: what the last + 1 was rounded to, in words. stuck: what the last + 1 should have given, when nothing came of it
  /** The gap at a number: the worth of the third digit, counted from the first one that is 1. Below 1 it gets no finer here. */
  const gap = (v) => 2 ** (Math.max(0, Math.floor(Math.log2(v || 1))) - 2);
  /** The nearest number that three digits can hold. In the middle between two, the one that ends in 0. */
  function fit(v) { const g = gap(v), q = v / g, low = Math.floor(q), rest = q - low; return (rest > 0.5 || rest === 0.5 && low % 2 ? low + 1 : low) * g; }
  const ALL = [];
  for (let v = 0; v <= MOST; v += gap(v)) ALL.push(v);
  const nearest = (v) => ALL.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  const X = (v) => LEFT + v * UNIT, name = (v) => String(v);
  const svg = stage.svg(W, H, 'A ruler with all numbers that three binary digits can hold, and the places of the digits under it');
  const g = svg.group(), text = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  stage.drawn(() => {
    g.clear();
    const d = gap(value), x = X(value);
    text(limit(x, 40, W - 40), 22, name(value), 'middle', `${INK};font-size:24px;font-weight:700`);
    g.add('path', { d: `M${x} 30V${RULER - 16}`, class: 'e dashed' });
    g.add('path', { d: `M${X(0)} ${RULER}H${X(MOST)}`, class: 'axis' });
    for (const v of ALL) g.add('path', { d: `M${X(v)} ${RULER - 11}v22`, class: v === value ? 'e heavy' : 'a' });
    for (const v of [0, 2, 4, 8, 12, 16, 20, 24, 28]) text(X(v), RULER + 28, v, 'middle');
    if (value < MOST) g.add('rect', { x, y: RULER - 7, width: d * UNIT, height: 14, class: 'b area plain', style: 'fill-opacity:.7' });
    g.add('circle', { cx: x, cy: RULER, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: RULER, r: 7, class: 'e grip' });
    text(LEFT, 140, value < MOST ? `To the next number: ${SAYS[PLACES.indexOf(d)]}` : 'The last one here', 'strong b');
    // The places, with the three that are kept in a frame.
    const first = PLACES.indexOf(d * 4);
    PLACES.forEach((p, i) => {
      const cx = GRID + (i + 0.5) * CELL, kept = i >= first && i < first + 3, bit = Math.floor(value / p) % 2;
      text(cx, TILES - 9, SAYS[i], 'middle');
      g.add('rect', { x: cx - 20, y: TILES, width: 40, height: 40, rx: 7, class: kept ? 'e area' : 'f dashed', style: kept ? null : 'opacity:.7' });
      if (kept) text(cx, TILES + 28, bit, 'middle', `${MONO};font-size:22px;font-weight:600`);
    });
    g.add('rect', { x: GRID + first * CELL - 1, y: TILES - 4, width: 3 * CELL + 2, height: 48, rx: 10, class: 'e heavy' });
    text(limit(GRID + (first + 1.5) * CELL, 78, 282), TILES + 62, 'only these three are kept', 'middle');
    if (stuck) text(W / 2, H - 8, `${name(value)} + 1 is ${stuck}. It isn't there, so ${name(value)} stays.`, 'middle strong c');
    else if (moved) text(W / 2, H - 8, moved, 'middle strong c');
    else text(W / 2, H - 8, PLACES.filter((p) => Math.floor(value / p) % 2).map((p) => SAYS[PLACES.indexOf(p)]).join(' + ') + (value ? ` = ${name(value)}` : 'all digits are 0'), 'middle', INK);
  });
  const set = (v) => { value = v; stuck = moved = null; };
  stage.handle({
    at: () => [X(value), RULER], way: 'sideways', to: (x) => set(nearest((x - LEFT) / UNIT)),
    axes: [{ label: 'Number', min: 0, max: ALL.length - 1, step: 1, get: () => ALL.indexOf(value), set: (i) => set(ALL[i]), say: (i) => name(ALL[i]) }],
  });
  function add() { const to = Math.min(fit(value + 1), MOST); stuck = to === value && value < MOST ? value + 1 : null; moved = stuck === null && to !== value && to !== value + 1 ? `${name(value)} + 1 is ${value + 1}, and is kept as ${name(to)}.` : null; value = to; }
  stage.buttons([['+ 1', add]]);
  const go = (v, press = 0) => () => { set(v); for (let k = 0; k < press; k++) add(); stage.update(); };
  return {
    checks: { four: () => value < MOST && gap(value) === 4, stay: () => value === 8 && stuck !== null, quarter: () => gap(value) === 0.25 },
    solve: { four: go(20), stay: go(7, 2), quarter: go(1.5) },
    film: { stay: async (film) => { await film.set(0, ALL.indexOf(7)); for (let k = 0; k < 2; k++) await film.press('+ 1', 0.15); await film.wait(0.8); } },
  };
});
