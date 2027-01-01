// A belief is a curve: how believable is each share of throws in which a bottle cap lands open? A finger holds the top of the hill. Sideways it moves the
// most believable share, and up it makes the hill narrow, as its area is always 1. The hill is filled with 50 dots, each 2% of the belief, so areas can be counted.
visual('statistics-evidence-hill', (stage) => {
  const DOTS = 50, BINS = 25, LEFT = 12, EACH = 13.44, WIDE = BINS * EACH, FLOOR = 262, UNIT = 2 * EACH, MOST = 8.6, GRID = 1000; // UNIT: a density of 1, so that a dot has the area 1/50
  // The hill is a beta distribution with its top at `best`. `sure` is 0 for a level one, and larger the narrower it is.
  let best = 0.75, sure = 5;
  /** The heights of the hill at the middles of GRID pieces from 0 to 1, with the area 1. */
  function hill(m = best, c = sure) {
    const logs = Array.from({ length: GRID }, (_, i) => { const p = (i + 0.5) / GRID; return m * c * Math.log(p) + (1 - m) * c * Math.log(1 - p); }), top = Math.max(...logs);
    const list = logs.map((v) => Math.exp(v - top)), sum = list.reduce((s, v) => s + v, 0) / GRID;
    return list.map((v) => v / sum);
  }
  let now = hill();
  const area = (a, b) => now.reduce((s, v, i) => s + ((i + 0.5) / GRID > a && (i + 0.5) / GRID < b ? v : 0), 0) / GRID;
  const peak = (list = now) => Math.max(...list);

  const X = (p) => LEFT + p * WIDE, Y = (v) => FLOOR - v * UNIT;
  const svg = stage.svg(360, 306, 'A hill over the shares from 0% to 100%, filled with 50 dots, and a point at its top');
  svg.add('line', { x1: X(0.5), x2: X(0.5), y1: 16, y2: FLOOR, class: 'f dashed' });
  svg.add('text', { x: X(0.5) - 10, y: 18, class: 'f end' }, 'mostly closed');
  svg.add('text', { x: X(0.5) + 10, y: 18, class: 'a' }, 'mostly open');
  const dots = ['f', 'a'].map((c) => svg.add('path', { class: c, style: 'stroke-width:10' })), curve = svg.add('path', { class: 'e heavy' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (const v of [0, 0.25, 0.5, 0.75, 1]) svg.add('text', { x: limit(X(v), 20, 336), y: FLOOR + 18, class: 'middle' }, `${v * 100}%`);
  svg.add('text', { x: 180, y: 302, class: 'middle' }, 'share of throws in which it lands open');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    now = hill();
    svg.set(curve, { d: now.map((v, i) => (i % 8 === 4 || i === 0 || i === GRID - 1 ? `L${round(X((i + 0.5) / GRID), 1)} ${round(Y(v), 1)}` : '')).join('').replace('L', 'M') });
    // The dots stand where the 1st, 3rd, 5th … hundredth of the belief is, put into columns.
    const columns = Array(BINS).fill(0), places = [[], []];
    let sum = 0, k = 0;
    now.forEach((v, i) => {
      sum += v / GRID;
      for (; k < DOTS && sum >= (k + 0.5) / DOTS; k++) {
        const p = (i + 0.5) / GRID, c = Math.min(BINS - 1, Math.floor(p * BINS));
        places[p > 0.5 ? 1 : 0].push([X((c + 0.5) / BINS), FLOOR - (columns[c] + 0.5) * EACH]);
        columns[c]++;
      }
    });
    dots.forEach((d, i) => svg.set(d, { d: places[i].map(([x, y]) => `M${round(x, 1)} ${round(y, 1)}h0`).join('') || null }));
    for (const e of [halo, grip]) svg.set(e, { cx: X(best), cy: Y(peak()) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Most believable: [e:${sure < 0.05 ? 'all alike' : `${say(best * 100, 0)}%`}] | open in more than half: [a:${say(area(0.5, 1) * 100, 0)}%] | between 40% and 60%: ${say(area(0.4, 0.6) * 100, 0)}%`);
  /** The hill with its top at a height. It grows with `sure`, so that is found by halving. */
  function rise(v) {
    if (v < 1.04) { sure = 0; return; }
    let lo = 0, hi = 400;
    for (let k = 0; k < 18; k++) { const c = (lo + hi) / 2; if (peak(hill(best, c)) < Math.min(v, MOST)) lo = c; else hi = c; }
    sure = lo;
  }
  const put = (m, v) => { best = limit(snap(m, 0.05), 0, 1); rise(v); };
  stage.handle({
    at: () => [X(best), Y(peak())], to: (x, y) => put((x - LEFT) / WIDE, (FLOOR - y) / UNIT),
    axes: [
      { label: 'The top of the hill, sideways', min: 0, max: 1, step: 0.05, get: () => best, set: (v) => put(v, peak()), say: (v) => `${say(v * 100, 0)}%` },
      { label: 'The top of the hill, up', min: 1, max: MOST, step: 0.1, get: () => peak(), set: (v) => put(best, v), say: (v) => `height ${say(v, 1)}` },
    ],
  });
  const fresh = (test) => () => { now = hill(); return test(); };
  return {
    checks: { level: () => sure < 0.05, fair: fresh(() => best === 0.5 && area(0.4, 0.6) >= 0.9), maybe: fresh(() => best === 0.6 && Math.abs(area(0.5, 1) - 0.8) <= 0.03) },
    solve: {
      level: () => { put(0.5, 1); stage.update(); },
      fair: () => { put(0.5, 7); stage.update(); },
      maybe: () => { best = 0.6; for (sure = 1; sure < 60; sure += 0.5) { now = hill(); if (area(0.5, 1) >= 0.8) break; } stage.update(); },
    },
  };
});
