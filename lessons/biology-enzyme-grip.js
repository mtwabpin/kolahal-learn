// An enzyme: a finger pulls a sugar molecule apart, in water and in the pocket of an enzyme. The pocket bends the bond, so the same
// pull takes less energy. The bar at the right shows how much, beside what warmth often gives. A sugar of another shape doesn't fit.
visual('biology-enzyme-grip', (stage) => {
  const W = 360, H = 304, LEFT = [92, 118], RIGHT = 168, STRETCH = 84, BAR = [318, 268, 236]; // the bar: x, foot, height for 100
  const ALONE = 100, HELD = 35, WARM = 28;
  let where = 0, pull = 0, split = false, count = [0, 0, 0];

  // ---- The energy ----

  const needs = () => (where === 1 ? HELD : ALONE);
  /** As with a spring: twice as far takes four times the energy. */
  const energy = () => (split ? 0 : needs() * (pull / STRETCH) ** 2);

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A sugar molecule of two rings, and a bar for the energy that the pull takes');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const ring = (n, r, turn) => `M${Array.from({ length: n }, (_, i) => { const a = i * TAU / n + turn; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('L')}Z`;
  const SIX = ring(6, 30, 0), FIVE = ring(5, 28, Math.PI), pocket = (k) => [ring(6, 30 * k, 0), ring(5, 28 * k, Math.PI)];
  const enzyme = svg.group();
  enzyme.add('path', { d: 'M22 108C20 70 60 62 100 74C140 84 190 60 226 78C262 98 266 160 236 184C200 208 150 196 110 202C60 208 24 170 22 108Z', class: 'd', style: `${mix(30)};stroke-width:2` });
  const holes = [LEFT, [RIGHT, 118]].map(([x, y], i) => enzyme.add('path', { d: pocket(1.28)[i], class: 'd', style: 'fill:var(--card);stroke-width:2', transform: `translate(${x} ${y})` }));
  enzyme.add('path', { d: `M${LEFT[0] + 30} 102H${RIGHT - 26}V134H${LEFT[0] + 30}Z`, style: 'fill:var(--card);stroke:none' });
  enzyme.add('text', { x: 128, y: 186, class: 'd strong middle' }, 'enzyme');
  const bond = svg.add('path', { class: 'b heavy' }), oxygen = svg.add('circle', { r: 7, class: 'c solid', style: 'stroke:var(--card);stroke-width:2' });
  const left = svg.add('path', { d: SIX, class: 'b', style: `${mix(45)};stroke-width:3` }), right = svg.add('path', { class: 'b', style: `${mix(45)};stroke-width:3` });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const say1 = svg.add('text', { x: 12, y: 18, class: 'strong' }), done = svg.group();
  // The bar.
  const [bx, foot, tall] = BAR, Y = (v) => foot - v / 100 * tall;
  svg.add('text', { x: 350, y: 18, class: 'end' }, 'energy');
  svg.add('rect', { x: bx - 14, y: Y(100), width: 28, height: tall, rx: 8, class: 'f' });
  svg.add('rect', { x: bx - 14, y: Y(WARM), width: 28, height: tall * WARM / 100, rx: 8, class: 'c area plain' });
  const level = svg.add('rect', { x: bx - 8, width: 16, rx: 4, class: 'e solid plain' });
  const line = svg.add('path', { style: 'stroke:var(--text);stroke-width:3' }), splits = svg.add('text', { x: bx - 22, class: 'end' }, 'splits here');
  ['what', 'warmth', 'often gives'].forEach((t, i) => svg.add('text', { x: bx - 22, y: foot - 32 + i * 16, class: 'c end' }, t));

  function draw() {
    if (!stage.held) { if (split) split = false; pull = 0; }
    const in_ = where === 1, y = where === 2 ? 98 : LEFT[1], x = RIGHT + pull, up = in_ ? 9 * Math.min(1, pull / STRETCH) + 5 : 0;
    svg.show(enzyme, where > 0);
    svg.set(say1, {}, ['In water, alone', 'In the enzyme', 'It doesn\'t fit in'][where]);
    svg.set(left, { transform: `translate(${LEFT[0]} ${y})` });
    svg.set(right, { d: where === 2 ? SIX : FIVE, transform: `translate(${x} ${y})` });
    const a = LEFT[0] + 31, b = x - (where === 2 ? 31 : 29), m = (a + b) / 2;
    svg.set(bond, { d: split ? `M${a} ${y}h12M${b} ${y}h-10` : `M${a} ${y}L${m} ${y + up}L${b} ${y}`, style: `stroke-width:${split ? 4 : 5 - 3 * pull / STRETCH}` });
    svg.set(oxygen, { cx: split ? a + 14 : m, cy: y + (split ? 0 : up) });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(level, { y: Y(energy()), height: foot - Y(energy()) });
    svg.set(line, { d: `M${bx - 18} ${Y(needs())}H${bx + 18}` });
    svg.set(splits, { y: Y(needs()) + 14 });
    // What has been split so far: the two rings of each, in a row.
    done.clear();
    const n = count[where];
    done.add('text', { x: 12, y: 232 }, n ? 'split here:' : '');
    for (let i = 0; i < Math.min(n, 6); i++) {
      for (const k of [0, 1]) done.add('path', { d: k && where !== 2 ? FIVE : SIX, class: 'b', style: `${mix(45)};stroke-width:5`, transform: `translate(${22 + i * 36} ${248 + k * 24}) scale(.33)` });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `split: in water **${count[0]}** | in the [d:enzyme] **${count[1]}** | [e:energy] it takes: **${needs()}**`);
  const to = (x) => {
    if (split) { pull = Math.max(STRETCH, limit(x - RIGHT, 0, 102)); return; }
    pull = limit(x - RIGHT, 0, 102);
    if (pull >= STRETCH) { split = true; count[where]++; }
  };
  stage.handle({
    at: () => [RIGHT + pull, where === 2 ? 98 : LEFT[1]], way: 'sideways', to,
    axes: [{ label: 'Pull the right ring', min: 0, max: 100, step: 10, get: () => pull / STRETCH * 100, set: (v) => { stage.held = v > 0 && v < 100; to(RIGHT + v / 100 * STRETCH); }, say: () => `${say(energy(), 0)} of ${needs()}` }],
  });
  stage.choice({ label: 'Where it is', options: ['In water', 'Enzyme', 'Other sugar'], get: () => where, set: (i) => { [where, pull, split] = [i, 0, false]; } });
  const go = (i, n) => () => { where = i; count[i] = Math.max(count[i], n); [pull, split] = [0, false]; stage.update(); };
  const film = (i, times) => async (film) => {
    if (where !== i) await film.set(1, i);
    const y = i === 2 ? 98 : LEFT[1];
    for (let k = 0; k < times; k++) await film.move([RIGHT, y], [RIGHT + 100, y], 1.2);
  };
  return {
    checks: { alone: () => count[0] >= 1, held: () => count[1] >= 3, other: () => count[2] >= 1 },
    solve: { alone: go(0, 1), held: go(1, 3), other: go(2, 1) },
    film: { alone: film(0, 1), held: film(1, 3), other: film(2, 1) },
  };
});
