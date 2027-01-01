// Where the points of a folded figure come from on the sheet: a flap needs a circle of paper around its tip, with the flap's length as radius.
// All flaps are equally long here, so the longest they can be is half of the smallest distance between two tips.
visual('things-fold-flaps', (stage) => {
  const S = 244, X = 16, Y = 16, W = 360, H = 276, NEAR = 0.24, SNAP = 0.035;
  const START = { 4: [[0.3, 0.3], [0.7, 0.32], [0.28, 0.7], [0.68, 0.7]], 5: [[0.2, 0.25], [0.75, 0.2], [0.5, 0.48], [0.25, 0.78], [0.78, 0.75]], 6: [[0.15, 0.25], [0.5, 0.25], [0.85, 0.25], [0.15, 0.75], [0.5, 0.75], [0.85, 0.75]] };
  const COUNTS = [4, 5, 6], spots = structuredClone(START);
  let n = 4;
  const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** The two tips that are closest, and how long a flap can be: a share of the side. */
  function longest(list = spots[n]) {
    let best = [Infinity, 0, 1];
    for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) { const d = gap(list[i], list[j]); if (d < best[0]) best = [d, j, i]; }
    return { r: best[0] / 2, pair: best.slice(1) };
  }
  const svg = stage.svg(W, H, 'A square sheet with a circle around each tip, and a figure with as many flaps');
  const defs = svg.add('defs'), clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath'), id = `sheet${Math.random().toString(36).slice(2)}`;
  clip.id = id;
  defs.append(clip);
  clip.append(svg.add('rect', { x: X, y: Y, width: S, height: S }));
  svg.add('rect', { x: X, y: Y, width: S, height: S, class: 'f area bold', style: 'fill-opacity:.1' });
  const inside = svg.group({ 'clip-path': `url(#${id})` }), circles = Array.from({ length: 6 }, () => inside.add('circle', { class: 'a area' }));
  const tie = svg.add('path', { class: 'c bold dashed' });
  const FX = 312, FY = 118, sticks = svg.add('path', { class: 'a heavy', style: 'stroke-linecap:round' }), body = svg.add('circle', { cx: FX, cy: FY, r: 4, class: 'a solid' });
  svg.add('text', { x: FX, y: 28, class: 'middle' }, 'the figure');
  const long = svg.add('text', { x: FX, y: 196, class: 'a middle strong' });
  svg.add('text', { x: FX, y: 214, class: 'middle' }, 'of the side');
  const grips = Array.from({ length: 6 }, () => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const px = ([u, v]) => [X + u * S, Y + v * S], spot = (i) => px(spots[n][i] ?? [0.5, 0.5]);
  let holds = [];
  function draw() {
    const { r, pair } = longest(), list = spots[n];
    circles.forEach((c, i) => { svg.show(c, i < n); svg.set(c, { cx: spot(i)[0], cy: spot(i)[1], r: r * S }); });
    grips.forEach((g, i) => g.forEach((e) => { svg.show(e, i < n); svg.set(e, { cx: spot(i)[0], cy: spot(i)[1] }); }));
    svg.set(tie, { d: `M${pair.map((i) => px(list[i]).map((v) => round(v, 1)).join(' ')).join('L')}` });
    svg.set(sticks, { d: list.map((_, i) => { const a = TAU * (i + 0.5) / n - TAU / 4, l = r * 84; return `M${FX} ${FY}l${round(l * Math.cos(a), 1)} ${round(l * Math.sin(a), 1)}`; }).join('') });
    svg.set(long, {}, say(r, 2));
    holds.forEach((h, i) => h.show(i < n));
  }
  function to(i, u, v) {
    const near = (w) => { const q = limit(w, 0, 1), s = [0, 0.5, 1].find((z) => Math.abs(z - q) < SNAP); return s ?? q; };
    const p = [near(u), near(v)];
    // Two tips stay far enough apart for two fingers: one that comes too close stays where it was.
    if (i < n && spots[n].every((q, j) => j === i || gap(p, q) >= NEAR)) spots[n][i] = p;
  }
  stage.drawn(draw);
  holds = Array.from({ length: 6 }, (_, i) => stage.handle({
    at: () => spot(i), to: (x, y) => to(i, (x - X) / S, (y - Y) / S),
    axes: [0, 1].map((k) => ({ label: `Tip ${i + 1}, ${k ? 'down' : 'to the right'}`, min: 0, max: 1, step: 0.02, get: () => (spots[n][i] ?? [0.5, 0.5])[k], set: (v) => to(i, ...(k ? [spots[n][i]?.[0] ?? 0.5, v] : [v, spots[n][i]?.[1] ?? 0.5])), say: (v) => say(v, 2) })),
  }));
  stage.choice({ label: 'How many flaps', options: COUNTS.map((c) => `${c} flaps`), get: () => COUNTS.indexOf(n), set: (i) => { n = COUNTS[i]; } });
  draw();
  const BEST = { 4: [[0, 0], [1, 0], [0, 1], [1, 1]], 5: [[0, 0], [1, 0], [0.5, 0.5], [0, 1], [1, 1]], 6: [[0, 0], [0.5, 1 / 3], [1, 0], [0, 2 / 3], [0.5, 1], [1, 2 / 3]] };
  const done = (k, r) => () => n === k && !stage.held && longest().r >= r - 1e-9;
  const set = (k) => () => { n = k; spots[k] = structuredClone(BEST[k]); stage.update(); };
  const film = (k) => async (f) => { if (n !== k) await f.press(`${k} flaps`); for (let i = 0; i < k; i++) if (gap(spots[k][i], BEST[k][i]) > 0.01) await f.move(spot(i), px(BEST[k][i]), 0.7); await f.wait(0.4); };
  return { checks: { four: done(4, 0.47), five: done(5, 0.33), six: done(6, 0.27) }, solve: { four: set(4), five: set(5), six: set(6) }, film: { four: film(4), five: film(5), six: film(6) } };
});
