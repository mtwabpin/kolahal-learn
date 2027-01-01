// A pencil and a crayon that are pushed along a ruler. Where each begins and ends changes, and how long it is doesn't.
visual('primary-measuring-pencil', (stage) => {
  const CM = 24, X0 = 24, MOST = 13, TOP = 84, LOW = 134; // a centimeter in units of the drawing, the place of the 0, the last number, the ruler's two edges
  const THINGS = [
    { name: 'pencil', word: 'Pencil', color: 'a', long: 7, from: 3, y: 50 },
    { name: 'crayon', word: 'Crayon', color: 'b', long: 6, from: 7, y: 168 },
  ];
  const X = (cm) => X0 + cm * CM, end = (t) => t.from + t.long;
  /** A number with a half, as one writes it by hand. */
  const half = (n) => `${Math.floor(n) || (n % 1 ? '' : 0)}${n % 1 ? '½' : ''}`;
  const put = (t, from) => { t.from = limit(snap(from, 0.5), 0, MOST - t.long); };

  const svg = stage.svg(360, 202, 'A ruler with a pencil above it and a crayon below it');
  svg.add('rect', { x: 8, y: TOP, width: 344, height: LOW - TOP, rx: 6, class: 'f area' });
  const bands = THINGS.map((t, i) => svg.add('rect', { y: i ? LOW - 12 : TOP, height: 12, class: `${t.color} area plain`, style: 'fill-opacity:.55' }));
  let marks = '';
  for (let i = 0; i <= MOST * 2; i++) { const l = i % 2 ? 6 : 12; marks += `M${X(i / 2)} ${TOP}v${l}M${X(i / 2)} ${LOW}v${-l}`; }
  svg.add('path', { d: marks, class: 'axis' });
  for (let i = 0; i <= MOST; i++) svg.add('text', { x: X(i), y: (TOP + LOW) / 2 + 5, class: 'middle strong', style: 'stroke:none' }, i);
  const shapes = THINGS.map((t, i) => {
    const g = svg.group(), l = t.long * CM, edge = i ? LOW - t.y : TOP - t.y;
    // Dashed lines from both ends to the ruler, then the thing itself, drawn from its left end at 0.
    g.add('path', { d: `M0 0V${edge}M${l} 0V${edge}`, class: `${t.color} dashed` });
    if (i) {
      g.add('path', { d: `M4 -12H${l - 24}V-8L${l} -4V4L${l - 24} 8V12H4Q0 12 0 8V-8Q0 -12 4 -12Z`, class: 'b solid', style: 'stroke:none;fill-opacity:.9' });
      g.add('path', { d: `M18 -12V12M${l - 34} -12V12`, style: 'stroke:var(--card);stroke-width:3' });
    } else {
      g.add('path', { d: `M4 -12H${l - 28}V12H4Q0 12 0 8V-8Q0 -12 4 -12Z`, class: 'a solid', style: 'stroke:none;fill-opacity:.9' });
      g.add('path', { d: `M${l - 28} -12L${l} 0L${l - 28} 12Z`, class: 'a area bold' });
      g.add('path', { d: `M${l - 9} -4L${l} 0L${l - 9} 4Z`, class: 'a solid' });
      g.add('path', { d: 'M16 -12V12', style: 'stroke:var(--card);stroke-width:3' });
    }
    g.add('circle', { cx: l / 2, cy: 0, r: 9, class: 'grip', style: 'fill:var(--card);stroke:none' });
    g.add('path', { d: `M${l / 2 - 15} -4l-4 4l4 4M${l / 2 + 15} -4l4 4l-4 4`, style: 'stroke:var(--card);stroke-width:2.5' });
    return g;
  });
  const words = THINGS.map((t, i) => svg.add('text', { y: i ? t.y + 29 : t.y - 20, class: `${t.color} strong middle` }, `${t.long} cm`));
  stage.drawn(() => THINGS.forEach((t, i) => {
    svg.set(shapes[i].root, { transform: `translate(${X(t.from)} ${t.y})` });
    svg.set(bands[i], { x: X(t.from), width: t.long * CM });
    svg.set(words[i], { x: X(t.from + t.long / 2) });
  }));
  stage.numbers(() => THINGS.map((t) => `[${t.color}:${t.word}:] ${half(end(t))} − ${half(t.from)} = **${t.long} cm**`).join(' | '));
  for (const t of THINGS) {
    stage.handle({
      at: () => [X(t.from + t.long / 2), t.y], to: (x) => put(t, (x - X0) / CM - t.long / 2), way: 'sideways',
      axes: [{ label: `Where the ${t.name} begins`, min: 0, max: MOST - t.long, step: 0.5, get: () => t.from, set: (v) => put(t, v), say: (v) => `begins at ${half(v)}, ends at ${half(v + t.long)}` }],
    });
  }
  const [pencil, crayon] = THINGS, set = (p, c) => () => { put(pencil, p); if (c !== undefined) put(crayon, c); stage.update(); };
  return {
    checks: { zero: () => !stage.held && pencil.from === 0, twelve: () => !stage.held && end(pencil) === 12, both: () => !stage.held && pencil.from === crayon.from },
    solve: { zero: set(0), twelve: set(5), both: set(0, 0) },
  };
});
