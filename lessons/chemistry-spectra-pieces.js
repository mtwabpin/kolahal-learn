// Weighed in pieces: three molecules that weigh 86, and a blade that cuts one of them. The piece that keeps the plus is found in the mass spectrum below.
visual('chemistry-spectra-pieces', (stage) => {
  // Schematic, not measured: the places are the masses of the pieces. 100 for the line that is known to be the tallest, the other heights are chosen.
  const KINDS = [
    { name: 'Hexane', groups: ['CH₃', 'CH₂', 'CH₂', 'CH₂', 'CH₂', 'CH₃'], lines: { 29: 50, 41: 30, 43: 60, 56: 30, 57: 100, 71: 15, 86: 20 } },
    { name: 'Pentan-2-one', groups: ['CH₃', 'CO', 'CH₂', 'CH₂', 'CH₃'], lines: { 41: 15, 43: 100, 71: 15, 86: 20 } },
    { name: 'Pentan-3-one', groups: ['CH₃', 'CH₂', 'CO', 'CH₂', 'CH₃'], lines: { 27: 15, 29: 60, 57: 100, 86: 20 } },
  ], WEIGHT = { 'CH₃': 15, 'CH₂': 14, CO: 28 }, STEP = 54, Y = 46;
  let kind = 0, cut = 0, x = null, right = false, found = new Set([86]), was = false;
  const groups = () => KINDS[kind].groups, left = () => 180 - (groups().length - 1) * STEP / 2, at = (i) => left() + i * STEP, edge = (i) => at(i) - STEP / 2;
  const mass = (from, to) => groups().slice(from, to).reduce((m, g) => m + WEIGHT[g], 0);
  const charged = () => (!cut ? mass(0) : right ? mass(cut) : mass(0, cut)), other = () => mass(0) - charged();
  const near = (v) => limit(Math.round((v - edge(0)) / STEP), 0, groups().length - 1);
  const keep = () => { if (KINDS[kind].lines[charged()]) found.add(charged()); };

  const svg = stage.svg(360, 292, 'A chain of groups of atoms with a blade to cut it, and a schematic mass spectrum with a line for each kind of piece');
  const picture = svg.group(), BASE = 262, TOP = 150, X = (m) => 28 + (m - 10) / 80 * 314;
  svg.add('line', { x1: 20, x2: 348, y1: BASE, y2: BASE, class: 'axis' });
  for (const m of [20, 40, 60, 80]) { svg.add('line', { x1: X(m), x2: X(m), y1: BASE, y2: BASE + 5, class: 'axis' }); svg.add('text', { x: X(m), y: BASE + 20, class: 'middle' }, m); }
  const spectrum = svg.group();
  function draw() {
    if (stage.held) was = true; else if (was) { was = false; if (x !== null) { cut = near(x); x = null; } }
    if (!stage.held) keep();
    picture.clear(); spectrum.clear();
    const gap = (i) => (cut && x === null ? (i < cut ? -11 : 11) : 0), plus = (i) => !cut || (right ? i >= cut : i < cut);
    groups().forEach((g, i) => { if (i && !(cut === i && x === null)) picture.add('line', { x1: at(i - 1) + gap(i - 1), x2: at(i) + gap(i), y1: Y, y2: Y, class: 'f heavy' }); });
    groups().forEach((g, i) => {
      const whole = x !== null, c = whole ? 'f' : plus(i) ? 'c' : 'f';
      picture.add('circle', { cx: at(i) + gap(i), cy: Y, r: 20, style: 'fill:var(--card);stroke:none' });
      picture.add('circle', { cx: at(i) + gap(i), cy: Y, r: 20, class: `${c} dot`, style: whole || plus(i) ? null : 'fill-opacity:.45' });
      picture.add('text', { x: at(i) + gap(i), y: Y + 5, class: 'middle on' }, g);
    });
    if (x === null) {
      const [from, to] = !cut ? [0, groups().length - 1] : right ? [cut, groups().length - 1] : [0, cut - 1];
      picture.add('text', { x: at(from) + gap(from) - 17, y: Y - 17, class: 'c strong middle', style: 'font-size:20px' }, '+');
      // From the piece with the plus down to its line.
      const mid = (at(from) + gap(from) + at(to) + gap(to)) / 2, m = charged();
      picture.add('path', { d: `M${mid} ${Y + 24}C${mid} ${Y + 62} ${X(m)} ${TOP - 54} ${X(m)} ${TOP - 20}`, class: 'c dashed', style: 'fill:none;stroke-opacity:.7' });
    }
    const bx = x ?? edge(cut);
    picture.add('line', { x1: bx, x2: bx, y1: 14, y2: 84, class: 'e bold' });
    picture.add('circle', { cx: bx, cy: 92, r: 15, class: 'e halo', style: 'fill:var(--card)' });
    picture.add('circle', { cx: bx, cy: 92, r: 8, class: 'e grip' });
    const H = (h) => BASE - h / 100 * (BASE - TOP);
    for (const [m, h] of Object.entries(KINDS[kind].lines)) {
      const now = x === null && Number(m) === charged(), seen = found.has(Number(m));
      spectrum.add('line', { x1: X(m), x2: X(m), y1: BASE, y2: H(h), class: now ? 'c heavy' : seen ? 'e bold' : 'f bold', style: now || seen ? null : 'stroke-opacity:.55' });
      if (now || seen) spectrum.add('text', { x: X(m), y: H(h) - 6, class: `${now ? 'c' : 'e'} strong middle` }, m);
    }
    if (x === null && !KINDS[kind].lines[charged()]) spectrum.add('text', { x: X(charged()), y: BASE - 8, class: 'c middle' }, 'no tall line');
  }
  stage.drawn(draw);
  const to = (v) => { x = limit(v, edge(0), edge(groups().length - 1)); };
  stage.handle({ at: () => [x ?? edge(cut), 92], way: 'sideways', to, axes: [{ label: 'Cut after the group', min: 0, max: 5, step: 1, get: () => cut, set: (v) => { x = null; cut = limit(Math.round(v), 0, groups().length - 1); }, say: (v) => (v ? String(v) : 'whole') }] });
  stage.numbers(() => (x !== null ? 'Let go to cut' : cut ? `[c:with the plus]: **${charged()}** | the other, not seen: ${other()}` : `the whole molecule: **${charged()}**`));
  stage.choice({ label: 'Which piece keeps the plus', options: ['Plus left', 'Plus right'], get: () => Number(right), set: (v) => { right = v === 1; } });
  const choose = (v) => { if (v !== kind) { kind = v; cut = 0; found = new Set([86]); } };
  stage.choice({ label: 'The molecule', options: KINDS.map((k) => k.name), get: () => kind, set: choose });
  const go = (k, c, r) => () => { choose(k); x = null; cut = c; right = r; stage.update(); };
  const is = (k, m) => !stage.held && kind === k && cut > 0 && charged() === m;
  return {
    checks: { tall: () => is(0, 57), same: () => is(0, 43), which: () => is(2, 57) },
    solve: { tall: go(0, 4, false), same: go(0, 3, false), which: go(2, 2, true) },
    film: { which: async (film) => { await film.set(2, 2); await film.set(0, 2); await film.set(1, 1); } },
  };
});
