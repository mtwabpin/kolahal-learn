// How much water feeds one bird, if it eats plants, those that eat plants, or small fish: a finger moves the bird up a step and pulls the
// edge of the water. What goes on at each step was measured at Silver Springs (Odum 1957), in kcal for each m² and year. What the bird needs is chosen.
visual('biology-ecosystem-steps', (stage) => {
  const MJ = 4.184 / 1000, NEED = 500; // MJ a year for one bird
  const PASSED = [20810, 3368, 383, 21].map((kcal) => kcal * MJ); // taken in by plants, plant eaters, small hunters, large fish
  const EATS = ['plants', 'snails and insects', 'small fish'];
  let step = 0, side = 30, lift = null;
  const birds = (s = step, a = side) => Math.floor(a * a * PASSED[s + 1] / NEED);
  const needs = (s) => NEED / PASSED[s + 1]; // m² for one bird

  const spoken = (n) => (n < 100 ? Math.ceil(n) : Number(n.toPrecision(2)));

  const svg = stage.svg(360, 318, 'On the left steps with the energy that goes on, and a bird on one of them. On the right a square of water seen from above, with the birds it feeds');
  const ROW = [286, 214, 142, 70], BARS = 12, PER = 86 / PASSED[0], LEFT = 150, TOP = 92, M = 2.5;
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('text', { x: BARS, y: 14, style: 'fill:var(--text)' }, 'MJ for each m² a year');
  const WHO = ['taken in by plants', 'by plant eaters', 'by their hunters', 'by large fish'];
  PASSED.forEach((e, i) => {
    svg.add('rect', { x: BARS, y: ROW[i] - 9, width: Math.max(e * PER, 1), height: 18, rx: Math.min(4, e * PER / 2), class: 'b solid', style: 'stroke:none' });
    svg.add('text', { x: BARS + e * PER + 5, y: ROW[i] + 5, class: 'b strong' }, i === 3 ? '0.09' : say(e, i > 1 ? 1 : 0));
    svg.add('text', { x: BARS, y: ROW[i] + 24 }, WHO[i]);
  });
  svg.add('path', { d: `M${LEFT - 8} 20V312`, class: 'grid' });
  const water = svg.add('rect', { rx: 3, class: 'a', style: `${mix(26)};stroke-width:2.5` }), flock = svg.group(), hint = svg.add('rect', { class: 'a dashed' });
  const edge = svg.add('text', { class: 'middle', style: 'fill:var(--text)' }), head = svg.add('text', { x: LEFT + 2, y: 50, class: 'strong' }), sub = svg.add('text', { x: LEFT + 2, y: 69, style: 'fill:var(--text)' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'a halo' });
  grip.add('circle', { r: 8, class: 'a grip' });
  const bird = svg.group();
  bird.add('circle', { r: 16, class: 'e', style: `${mix(20)};stroke-width:2.5` });
  bird.add('path', { d: 'M-12 2Q-3 -9 6 -4Q8 -10 12 -7L15 -5L11 -3Q9 7 -2 7Q-8 7 -12 2Z', class: 'e solid' });
  const BX = 122, rowOf = (s) => ROW[s + 1] - 9;
  function draw() {
    if (lift !== null && !stage.held) lift = null;
    const s = side * M, n = birds();
    svg.set(water, { x: LEFT, y: TOP, width: s, height: s });
    const need = Math.sqrt(needs(step)) * M;
    svg.set(hint, { x: LEFT, y: TOP, width: need, height: need });
    flock.clear();
    // Each bird a dot, in rows that fill the water.
    const cols = Math.ceil(Math.sqrt(n)), gap = s / Math.max(1, cols), r = limit(gap * 0.3, 1.6, 7);
    for (let i = 0; i < n; i++) flock.add('circle', { cx: LEFT + gap * (i % cols + 0.5), cy: TOP + gap * (Math.floor(i / cols) + 0.5), r, class: 'e solid', style: 'stroke:none' });
    svg.set(edge, { x: LEFT + Math.max(s / 2, 24), y: TOP - 6 }, `${side} m`);
    svg.set(head, {}, `feeds ${n} ${n === 1 ? 'bird' : 'birds'}`);
    svg.set(sub, {}, `that eat${n === 1 ? 's' : ''} ${EATS[step]}`);
    svg.set(grip.root, { transform: `translate(${LEFT + s} ${TOP + s})` });
    svg.set(bird.root, { transform: `translate(${BX} ${lift ?? rowOf(step)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Water **${side * side} m²** | one bird needs about ${spoken(needs(step))} m²`);
  stage.handle({
    at: () => [BX, lift ?? rowOf(step)], way: 'upright',
    to: (x, y) => { lift = limit(y, rowOf(2), rowOf(0)); step = [0, 1, 2].reduce((best, i) => (Math.abs(rowOf(i) - lift) < Math.abs(rowOf(best) - lift) ? i : best), 0); },
    axes: [{ label: 'The bird eats', min: 0, max: 2, step: 1, get: () => step, set: (v) => { step = Math.round(v); lift = null; }, say: (v) => EATS[Math.round(v)] }],
  });
  stage.handle({
    at: () => [LEFT + side * M, TOP + side * M], to: (x, y) => { side = limit(Math.round(((x - LEFT) + (y - TOP)) / 2 / M), 5, 80); },
    axes: [{ label: 'Side of the water in meters', min: 5, max: 80, step: 1, get: () => side, set: (v) => { side = Math.round(v); }, say: (v) => `${Math.round(v)} m` }],
  });
  const least = (s) => () => !stage.held && step === s && birds() >= 1 && side * side < needs(s) * 1.45;
  const put = (s, a) => () => { step = s; side = a; lift = null; stage.update(); };
  return { checks: { plants: least(0), snails: least(1), fish: least(2) }, solve: { plants: put(0, 6), snails: put(1, 18), fish: put(2, 76) } };
});
