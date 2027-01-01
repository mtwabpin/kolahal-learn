// Other scales, other steps: the half of a guitar's neck up to the octave, with any number of equal steps. The fifth fret is pulled, all others follow: it moves
// five times as far as the first one, so a finger finds 19 and 24 steps too.
// On each string a diamond marks where a pure interval would be, and the nearest fret says by how many cents it misses.
visual('physics-twelve-frets', (stage) => {
  const PURE = [['Fifth', 3 / 2], ['Fourth', 4 / 3], ['Major third', 5 / 4], ['Minor third', 6 / 5]], GOOD = 8; // cents
  const PULLED = 5;
  let n = 7;
  const cents = (r) => 1200 * Math.log2(r), nearest = (r, steps = n) => Math.round(steps * Math.log2(r)), off = (r, steps = n) => nearest(r, steps) * 1200 / steps - cents(r);

  const H = 238, NUT = 14, HALF = 246, X = (r) => NUT + 2 * HALF * (1 - 1 / r), fret = (k, steps = n) => X(2 ** (k / steps)), TOP = 26, ROW = 44, END = 196, KNOB = 220;
  const svg = stage.svg(360, H, 'Four strings over frets, up to the middle of the strings. A diamond on each marks a pure interval');
  svg.add('rect', { x: NUT, y: TOP - 14, width: HALF, height: END - TOP + 14, class: 'f area plain', style: 'fill-opacity:.12' });
  const bars = Array.from({ length: 31 }, () => svg.add('line', { y1: TOP - 14, y2: END, class: 'f bold' })), first = svg.add('path', { class: 'e heavy' });
  svg.add('line', { x1: NUT, x2: NUT, y1: TOP - 14, y2: END, class: 'heavy', style: 'stroke:var(--text)' });
  const rows = PURE.map(([name, r], i) => {
    const y = TOP + 12 + i * ROW;
    svg.add('line', { x1: NUT, x2: NUT + HALF, y1: y, y2: y, style: 'stroke:var(--text);stroke-width:1.5' });
    svg.add('path', { d: `M${round(X(r), 1)} ${y - 10}l7 10l-7 10l-7 -10Z`, class: 'b area bold' });
    svg.add('text', { x: 272, y: y - 2 }, name);
    return { r, y, dot: svg.add('circle', { cy: y, r: 5 }), text: svg.add('text', { x: 272, y: y + 15 }) };
  });
  svg.add('text', { x: 278, y: END + 16 }, 'octave');
  const halo = svg.add('circle', { cy: KNOB, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: KNOB, r: 8, class: 'e grip' });

  function draw() {
    bars.forEach((b, k) => { svg.show(b, k < n); if (k < n) svg.set(b, { x1: fret(k + 1), x2: fret(k + 1) }); });
    svg.set(first, { d: `M${round(fret(PULLED), 1)} ${TOP - 14}V${KNOB - 10}` });
    for (const { r, dot, text } of rows) {
      const v = off(r), c = Math.abs(v) <= GOOD ? 'd' : 'c';
      svg.set(dot, { cx: fret(nearest(r)), class: `${c} solid` });
      svg.set(text, { class: `${c} strong` }, `${v > 0.5 ? '+' : ''}${say(v, 0)} cents`);
    }
    for (const e of [halo, grip]) svg.set(e, { cx: fret(PULLED) });
  }
  stage.drawn(draw);
  const set = (v) => { n = limit(Math.round(v), 5, 31); };
  stage.handle({
    at: () => [fret(PULLED), KNOB], way: 'sideways', to: (x) => { const part = limit((x - NUT) / (2 * HALF), 0.05, 0.5); set(-PULLED / Math.log2(1 - part)); },
    axes: [{ label: 'Place of the fifth fret', min: 5, max: 31, step: 1, get: () => n, set, say: (v) => `${v} equal steps` }],
  });
  stage.stepper({ label: 'Equal steps', color: 'e', min: 5, max: 31, get: () => n, set });
  const go = (v) => () => { set(v); stage.update(); }, at = (v) => () => !stage.held && n === v;
  return { checks: { twelve: at(12), nineteen: at(19), quarter: at(24) }, solve: { twelve: go(12), nineteen: go(19), quarter: go(24) } };
});
