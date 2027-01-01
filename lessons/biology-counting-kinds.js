// When have you seen all kinds? A lamp draws moths on a meadow and in a wood. A finger pulls the nights along: kinds light up, the common ones first, and
// the curves rise ever more slowly. The wood has more kinds, but most of them are rare, so at first it looks poorer.
visual('biology-counting-kinds', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const NIGHTS = 40, EACH = 10;
  const shares = (n, k) => { const w = Array.from({ length: n }, (_, i) => k ** i), s = w.reduce((a, b) => a + b, 0); return w.map((v) => v / s); };
  /** A place: for each kind, commonest first, the night it was first seen in, or Infinity. */
  const place = (name, color, n, k, seed) => {
    const p = shares(n, k), random = draws(seed), first = Array(n).fill(Infinity);
    for (let night = 1; night <= NIGHTS; night++) for (let m = 0; m < EACH; m++) { let r = random(), i = 0; while (i < n - 1 && (r -= p[i]) > 0) i++; first[i] = Math.min(first[i], night); }
    return { name, color, n, first, seen: (night) => first.filter((f) => f <= night).length };
  };
  const meadow = place('meadow', 'b', 18, 0.96, 9), wood = place('wood', 'a', 30, 0.82, 11), places = [meadow, wood];
  let night = 1;
  const svg = stage.svg(360, 318, 'How many kinds of moths have been seen after each night, on a meadow and in a wood, and below a moth for each kind');
  const plot = stage.plot({ svg, x: [0, NIGHTS], y: [0, 30], box: [34, 20, 338, 168], xStep: 10, yStep: 10, numbers: false });
  // The numbers stand clear of the grip.
  for (let v = 10; v <= NIGHTS; v += 10) svg.add('text', { x: plot.X(v), y: 197, class: 'middle' }, v);
  for (const v of [10, 20, 30]) svg.add('text', { x: 28, y: plot.Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: plot.X(0), y: 197, class: 'middle' }, 'night');
  svg.add('text', { x: 40, y: 11 }, 'kinds seen');
  const steps = (p, to) => { let d = `M${plot.X(0)} ${plot.Y(0)}`; for (let i = 1; i <= to; i++) d += `H${round(plot.X(i), 1)}V${round(plot.Y(p.seen(i)), 1)}`; return d; };
  const curves = places.map((p) => plot.inside.add('path', { class: `${p.color} heavy`, style: 'stroke-width:3' }));
  const names = places.map((p) => svg.add('text', { class: `${p.color} strong end` }, p.name));
  const up = svg.add('line', { class: 'e dashed' }), halo = svg.add('circle', { cy: plot.bottom, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: plot.bottom, r: 8, class: 'e grip' });
  // A moth for each kind: the meadow's in one row, the wood's in two.
  const moth = (x, y) => `M${x} ${y - 4}V${y + 5}M${x} ${y - 2}C${x - 3} ${y - 8} ${x - 9} ${y - 6} ${x - 7.5} ${y - 1}C${x - 7} ${y + 2} ${x - 3} ${y + 5} ${x} ${y + 1}C${x + 3} ${y + 5} ${x + 7} ${y + 2} ${x + 7.5} ${y - 1}C${x + 9} ${y - 6} ${x + 3} ${y - 8} ${x} ${y - 2}Z`;
  const rows = [], row = (p, from, to, y) => { for (let i = from; i < to; i++) rows.push({ p, i, e: svg.add('path', { d: moth(16 + 18.6 * (i - from), y), class: p.color }) }); };
  svg.add('text', { x: 6, y: 222, class: 'b' }, 'meadow, from common to rare');
  row(meadow, 0, 18, 238);
  svg.add('text', { x: 6, y: 264, class: 'a' }, 'wood, from common to rare');
  row(wood, 0, 15, 280);
  row(wood, 15, 30, 303);
  function draw() {
    const x = plot.X(night);
    places.forEach((p, k) => {
      svg.set(curves[k], { d: steps(p, night) });
      const mine = p.seen(night), other = places[1 - k].seen(night), above = mine > other || (mine === other && k === 0);
      const show = night >= 15;
      svg.show(names[k], show);
      svg.set(names[k], { x: x - 4, y: plot.Y(mine) + (above ? -8 : 19) });
    });
    for (const { p, i, e } of rows) { const on = p.first[i] <= night; svg.set(e, { style: on ? 'fill:var(--c);fill-opacity:.75' : 'stroke-opacity:.45;stroke-width:1;stroke-dasharray:2 2' }); }
    svg.set(up, { x1: x, x2: x, y1: plot.top, y2: plot.bottom });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
  }
  stage.drawn(draw);
  stage.numbers(() => `Night **${night}** | [b:meadow ${meadow.seen(night)}] | [a:wood ${wood.seen(night)}]`);
  const set = (v) => { night = limit(Math.round(v), 1, NIGHTS); };
  stage.handle({ at: () => [plot.X(night), plot.bottom], to: (x) => set(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Night', min: 1, max: NIGHTS, step: 1, get: () => night, set, say: (v) => `night ${round(v, 0)}: meadow ${meadow.seen(night)}, wood ${wood.seen(night)} kinds` }] });
  const go = (n) => () => { night = n; stage.update(); }, first = (ok) => Array.from({ length: NIGHTS }, (_, i) => i + 1).find(ok);
  // The night from which on the wood stays ahead.
  const ahead = first((n) => Array.from({ length: NIGHTS - n + 1 }, (_, i) => n + i).every((m) => wood.seen(m) > meadow.seen(m))), full = first((n) => meadow.seen(n) === meadow.n);
  return {
    numbers: () => ({ ahead, full, m: Array.from({ length: NIGHTS }, (_, i) => meadow.seen(i + 1)), w: Array.from({ length: NIGHTS }, (_, i) => wood.seen(i + 1)) }),
    checks: { poor: () => !stage.held && night >= 3 && night < ahead && meadow.seen(night) >= wood.seen(night) + 3, full: () => !stage.held && night >= full, wood: () => !stage.held && night === NIGHTS },
    solve: { poor: go(4), full: go(full), wood: go(NIGHTS) },
  };
});
