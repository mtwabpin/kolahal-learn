// Prime numbers and factors: tiles flow to a wall that is pulled. Only some widths leave no tile over.
visual('math-tile-rectangles', (stage) => {
  const S = 20, X = 20, RAIL = 38, TOP = 60, WIDEST = 16;
  let n = 12, wide = 9, tried = new Set([9]);
  const over = () => n % wide, rows = () => Math.floor(n / wide);
  const primes = (v) => { const out = []; for (let p = 2; v > 1; p++) while (v % p === 0) { out.push(p); v /= p; } return out; };
  // Every width that the wall passes on its way is tried.
  const setWide = (v) => {
    const to = limit(Math.round(v), 2, WIDEST), way = Math.sign(to - wide);
    while (wide !== to) { wide += way; tried.add(wide); }
  };
  const setNumber = (v) => { if (v !== n) { n = v; tried = new Set([wide]); } };

  const svg = stage.svg(360, 306, 'Square tiles in rows, as many in a row as the place of a wall allows');
  svg.add('line', { x1: X, x2: X + WIDEST * S, y1: RAIL, y2: RAIL, class: 'axis' });
  const marks = svg.group(), tiles = svg.group(), wall = svg.add('line', { y1: RAIL, class: 'e heavy' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    marks.clear();
    for (let w = 2; w <= WIDEST; w++) {
      const x = X + w * S, fits = tried.has(w) && n % w === 0;
      if (fits) marks.add('circle', { cx: x, cy: 13, r: 9.5, class: 'd area' });
      marks.add('text', { x, y: 17.5, class: `middle ${fits ? 'd' : ''}`, style: fits ? 'stroke:none;font-weight:700' : 'stroke:none' }, w);
      if (tried.has(w) && !fits) marks.add('line', { x1: x - 8, x2: x + 8, y1: 19, y2: 7, class: 'c' });
      marks.add('line', { x1: x, x2: x, y1: RAIL - 3, y2: RAIL + 3, class: 'axis' });
    }
    tiles.clear();
    const full = rows() * wide;
    for (let i = 0; i < n; i++) {
      const [x, y] = [X + i % wide * S, TOP + Math.floor(i / wide) * S];
      tiles.add('rect', { x: x + 1, y: y + 1, width: S - 2, height: S - 2, rx: 3, class: i >= full ? 'c area' : over() ? 'a area' : 'd area' });
      if (i >= full) tiles.add('path', { d: `M${x + 7} ${y + 7}l6 6m0 -6l-6 6`, class: 'c' });
    }
    svg.set(wall, { x1: X + wide * S + 1, x2: X + wide * S + 1, y2: TOP + Math.ceil(n / wide) * S });
    svg.set(grip.root, { transform: `translate(${X + wide * S} ${RAIL})` });
  });
  stage.numbers(() => {
    const r = rows();
    if (!r) return `${n} tiles don’t fill one row of ${wide}`;
    if (over()) return `${n} = ${wide} · ${r} + [c:${over()}] | [c:${over()} left over]`;
    const parts = [...primes(wide), ...primes(r)].sort((a, b) => a - b);
    return `[d:${n} = ${wide} · ${r}]${r > 1 && parts.length > 2 ? ` | = ${parts.join(' · ')}` : ''}`;
  });
  stage.handle({
    at: () => [X + wide * S, RAIL], to: (x) => setWide((x - X) / S), way: 'sideways',
    axes: [{ label: 'Tiles in a row', min: 2, max: WIDEST, step: 1, get: () => wide, set: setWide }],
  });
  stage.stepper({ label: 'Tiles', color: 'a', min: 4, max: 24, get: () => n, set: setNumber });
  const all = (...list) => list.every((w) => tried.has(w));
  const set = (number, ...widths) => () => { setNumber(number); for (const w of widths) setWide(w); stage.update(); };
  return {
    checks: { twelve: () => n === 12 && wide === 4, thirteen: () => n === 13 && all(2, 3, 4, 5, 6), all: () => n === 24 && all(2, 3, 4, 6, 8, 12) },
    solve: { twelve: set(12, 4), thirteen: set(13, 6, 2), all: set(24, 2, 12) },
    // Part 0 is the wall, part 1 the number of tiles.
    film: {
      thirteen: async (film) => { await film.set(1, 13); await film.set(0, 6); await film.set(0, 2); },
      all: async (film) => { await film.set(1, 24); await film.set(0, 2); await film.set(0, 12); },
    },
  };
});
