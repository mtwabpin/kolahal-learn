// Starch is cut: the finger is the enzyme. In the mouth it cuts inside the chain and leaves twos and threes, in the stomach acid it has
// lost its shape, and at the wall of the gut another one cuts the last links. Single sugars go through the wall into the blood.
visual('biology-food-scissors', (stage) => {
  const W = 360, H = 322, N = 12, WALL = 238, HOME = [326, 40];
  const PLACES = [['Mouth', 'amylase', 'c'], ['Stomach', 'amylase in acid', 'f'], ['Wall of the gut', 'maltase', 'd']];
  let place = 0, cut = new Set(), tool = [...HOME], tried = false, at = 0;

  // ---- The chain ----

  /** Where sugar i lies, in three rows that turn back and forth, and the middle of the link after it. */
  const spot = (i) => { const row = Math.floor(i / 4), k = i % 4; return [66 + (row % 2 ? 3 - k : k) * 68, 82 + row * 58]; };
  const link = (i) => { const [a, b] = [spot(i), spot(i + 1)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  /** The pieces, as lists of the sugars in them. */
  function pieces() {
    const out = [[0]];
    for (let i = 1; i < N; i++) { if (cut.has(i - 1)) out.push([]); out.at(-1).push(i); }
    return out;
  }
  /** Whether the enzyme that is here can cut the link after sugar i. */
  function fits(i) {
    if (cut.has(i) || place === 1) return false;
    const piece = pieces().find((p) => p.includes(i)), left = i - piece[0] + 1, right = piece.length - left;
    return place === 0 ? left > 1 && right > 1 : left === 1 || right === 1;
  }
  const inBlood = (piece) => place === 2 && piece.length === 1;

  function touch(from, to) {
    // All links on the way of the finger, in the order in which it meets them.
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]], l2 = dx * dx + dy * dy, met = [];
    for (let i = 0; i < N - 1; i++) {
      const [x, y] = link(i), t = l2 ? limit(((x - from[0]) * dx + (y - from[1]) * dy) / l2, 0, 1) : 0;
      if (Math.hypot(from[0] + dx * t - x, from[1] + dy * t - y) < 13) met.push([t, i]);
    }
    for (const [, i] of met.sort((p, q) => p[0] - q[0])) { at = i; if (place === 1 && !cut.has(i)) tried = true; if (fits(i)) cut.add(i); }
  }
  function choose(i) { place = i; tool = [...HOME]; tried = false; at = 0; }
  function fresh() { cut = new Set(); choose(0); }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A chain of twelve sugars, an enzyme that cuts it, and the blood behind the wall of the gut');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const back = svg.add('rect', { x: 2, y: 2, width: W - 4, height: WALL - 4, rx: 16 });
  const title = svg.add('text', { x: 14, y: 24, class: 'strong', style: 'stroke:none' }), name = svg.add('text', { x: 14, y: 42, style: 'stroke:none' });
  const gut = svg.group(); // pale as long as the food isn't there
  gut.add('rect', { x: 2, y: WALL + 22, width: W - 4, height: 60, rx: 12, class: 'c', style: `${mix(22)};stroke:none` });
  let cells = '';
  for (let k = 0; k < 12; k++) cells += `M${4 + k * 29.5} ${WALL}h26v16h-26Z`;
  gut.add('path', { d: cells, class: 'e', style: mix(28) });
  gut.add('text', { x: 14, y: WALL + 78, style: 'stroke:none' }, 'blood');
  const bonds = svg.group(), sugars = svg.group(), cutter = svg.group();
  const hexagon = (r) => `M${r} 0L${r / 2} ${r * 0.87}H${-r / 2}L${-r} 0L${-r / 2} ${-r * 0.87}H${r / 2}Z`;
  stage.drawn(() => {
    const [where, what, color] = PLACES[place];
    svg.set(back, { class: color, style: `${mix(place === 1 ? 24 : 10)};stroke:none` });
    gut.root.setAttribute('opacity', place === 2 ? 1 : 0.4);
    svg.set(title, {}, where);
    svg.set(name, {}, what);
    bonds.clear();
    sugars.clear();
    for (let i = 0; i < N - 1; i++) {
      if (cut.has(i)) continue;
      const [a, b] = [spot(i), spot(i + 1)];
      bonds.add('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, class: 'b heavy' });
    }
    for (const piece of pieces()) for (const i of piece) {
      const [x, y] = inBlood(piece) ? [70 + i * 24, WALL + 44] : spot(i);
      sugars.add('path', { d: hexagon(inBlood(piece) ? 10 : 15), transform: `translate(${x} ${y})`, class: 'b solid', style: 'stroke:var(--card);stroke-width:2' });
    }
    cutter.clear();
    const g = cutter.group({ transform: `translate(${round(tool[0], 1)} ${round(tool[1], 1)})` });
    if (place === 1) g.add('path', { d: 'M-15 6C-22 -12 -4 -16 -2 -6S-10 10 2 12S18 2 10 -4S4 -18 16 -14', class: 'f heavy' });
    else g.add('path', { d: 'M5 0L15 -12A19 19 0 1 0 15 12Z', class: color, style: `${mix(55)};stroke-width:2.5` });
    g.add('circle', { r: 7, class: 'e grip' });
  });
  stage.numbers(() => {
    const list = pieces(), ones = list.filter((p) => p.length === 1).length;
    return `pieces: **${list.length}** | the longest has **${Math.max(...list.map((p) => p.length))}** | in the blood: **${place === 2 ? ones : 0}** of ${N}`;
  });
  stage.handle({
    at: () => tool,
    to: (x, y) => { const to = [limit(x, 18, W - 18), limit(y, 20, WALL - 14)]; touch(tool, to); tool = to; },
    axes: [{ label: 'The link at which the enzyme is', min: 0, max: N - 2, step: 1, get: () => at, set: (v) => { at = Math.round(v); tool = link(at); touch(tool, tool); }, say: (v) => `link ${Math.round(v) + 1}` }],
  });
  stage.choice({ label: 'Where the food is', options: ['Mouth', 'Stomach', 'Gut'], get: () => place, set: choose });
  stage.buttons([['Another bite', fresh]]);
  const short = () => { cut = new Set([1, 3, 5, 7, 9]); };
  return {
    checks: {
      mouth: () => place === 0 && pieces().length > 1 && ![...Array(N - 1).keys()].some(fits),
      acid: () => tried,
      wall: () => place === 2 && cut.size === N - 1,
    },
    solve: {
      mouth: () => { fresh(); short(); stage.update(); },
      acid: () => { choose(1); tool = link(2); touch(tool, tool); stage.update(); },
      wall: () => { choose(2); cut = new Set([...Array(N - 1).keys()]); stage.update(); },
    },
    film: {
      mouth: (film) => film.set(0, N - 2),
      acid: async (film) => { await film.press('Stomach', 0.1); await film.set(0, 2); },
      wall: async (film) => { await film.press('Gut', 0.1); await film.set(0, N - 2); },
    },
  };
});
