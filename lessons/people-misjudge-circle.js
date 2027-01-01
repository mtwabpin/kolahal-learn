// An invented town of 180 people, 30% of whom ride a bicycle, and most of these live near each other. A finger walks through it: the twelve nearest are those one knows. Then forty are drawn by lot.
visual('people-misjudge-circle', (stage) => {
  const ACROSS = 18, DOWN = 10, N = ACROSS * DOWN, STEP = 19, KNOWN = 12, LOT = 40;
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(11), home = Array.from({ length: N }, (_, i) => [18.5 + (i % ACROSS) * STEP, 18 + Math.floor(i / ACROSS) * STEP]);
  // Who rides: the 54 for whom the place (two quarters with many bicycles) and chance together count most.
  const near = ([x, y], cx, cy, far) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * far ** 2));
  const taste = home.map((p) => near(p, 92, 62, 42) + 0.95 * near(p, 282, 140, 32) + 0.42 * random()), line = [...taste].sort((a, b) => b - a)[N * 0.3 - 1], rides = taste.map((t) => t >= line);
  const share = (list) => list.filter((i) => rides[i]).length / list.length * 100;
  let x = 156, y = 100, lot = null, times = 0;
  const circle = () => home.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0]).slice(0, KNOWN);
  const asked = () => lot ?? circle().map(([, i]) => i);
  const svg = stage.svg(360, 214, 'A town of 180 people as dots. The filled ones ride a bicycle, the empty ones don\'t');
  const ring = svg.add('circle', { class: 'e area', style: 'fill-opacity:.16' });
  const people = home.map(([cx, cy]) => svg.add('circle', { cx, cy, r: 5.6 })), marks = svg.add('path', { class: 'e bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const who = asked(), far = circle().at(-1)[0];
    people.forEach((p, i) => { const on = who.includes(i); svg.set(p, { class: rides[i] ? 'a solid' : 'f', style: on ? null : 'opacity:.38' }); });
    svg.show(ring, !lot);
    svg.set(ring, { cx: x, cy: y, r: far + 8 });
    svg.set(marks, { d: lot ? lot.map((i) => `M${home[i][0] - 8.2} ${home[i][1]}a8.2 8.2 0 1 0 16.4 0a8.2 8.2 0 1 0 -16.4 0`).join('') : '' });
    for (const e of [halo, grip]) { svg.set(e, { cx: x, cy: y }); svg.show(e, !lot); }
  });
  const walk = (a, b) => { x = limit(a, 50, 310); y = limit(b, 46, 168); lot = null; };
  stage.numbers(() => `${lot ? `${LOT} by lot` : 'The 12 you know'}: [a:${say(share(asked()), 0)}%] ride | whole town: **30%**`);
  stage.handle({ at: () => [x, y], to: walk, axes: [{ label: 'You, to the left and right', min: 50, max: 310, step: 8, get: () => x, set: (v) => walk(v, y) }, { label: 'You, up and down', min: 46, max: 168, step: 8, get: () => y, set: (v) => walk(x, v) }] });
  const draw = () => {
    const chance = draws(700 + times++), left = home.map((_, i) => i);
    lot = Array.from({ length: LOT }, () => left.splice(Math.floor(chance() * left.length), 1)[0]);
  };
  stage.buttons([['Ask 40 by lot', draw], ['Back to the 12', () => { lot = null; }]]);
  const go = (act) => () => { act(); stage.update(); };
  /** The place where the share among the twelve is largest or smallest, for solve(). */
  const best = (sign) => { let found = null; for (let a = 24; a <= 336; a += 8) for (let b = 24; b <= 186; b += 8) { walk(a, b); const v = sign * share(asked()); if (!found || v > found[0]) found = [v, a, b]; } walk(found[1], found[2]); };
  return {
    checks: { many: () => !stage.held && !lot && share(asked()) >= 75, none: () => !stage.held && !lot && share(asked()) === 0, lot: () => !!lot && Math.abs(share(lot) - 30) <= 8 },
    solve: { many: go(() => best(1)), none: go(() => best(-1)), lot: go(() => { do draw(); while (Math.abs(share(lot) - 30) > 8); }) },
  };
});
