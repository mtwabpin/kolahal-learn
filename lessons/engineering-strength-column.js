// A thin rod stands upright, and a finger presses on it through a spring. At one force it bows out, and pressing on takes no more.
visual('engineering-strength-column', (stage) => {
  // A round steel rod, 10 mm thick. Lengths in meters, forces in newtons, E in MPa.
  const THICK = 10, E = 210000, YIELD = 235, AREA = Math.PI * THICK ** 2 / 4, I = Math.PI * THICK ** 4 / 64, SQUASH = YIELD * AREA;
  const ENDS = ['Hinges', 'Clamped', 'Held midway'], HALF = [1, 0.5, 0.5];
  let long = 1, ends = 0, down = 4;
  /** Euler's force: what bows out is one half wave, as long as the rod or half as long. */
  const euler = (l = long, k = HALF[ends]) => Math.PI ** 2 * E * I / (l * 1000 * k) ** 2;
  // The spring takes 90 N for each unit. Once the rod gives way, the rest of the finger's way makes it bow out.
  const STIFF = 90, force = () => Math.min(down * STIFF, euler()), bows = () => down * STIFF > euler(), shorter = () => down - force() / STIFF;

  const W = 360, H = 326, X = 98, BASE = 306, M = 196, SPRING = 64, svg = stage.svg(W, H, 'A thin upright rod under a spring that is pressed down, and a scale with its force');
  svg.add('path', { d: `M${X - 44} ${BASE + 4}H${X + 44}`, class: 'f heavy' });
  const fixed = [svg.add('path', { class: 'f solid' }), svg.add('path', { class: 'f solid' })], pins = [0, 1].map(() => svg.add('circle', { r: 6, class: 'f dot' }));
  const guide = svg.add('path', { class: 'f dashed' }), rod = svg.add('path', { class: 'e', style: 'stroke-width:6' }), straight = svg.add('path', { class: 'f dashed' });
  const holds = [-1, 1].map(() => svg.add('path', { class: 'f solid' })), spring = svg.add('path', { class: 'f bold' }), plate = svg.add('path', { class: 'a heavy' });
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  // A scale of forces: how little it takes to bend the rod out, against what its steel could bear.
  const SX = 252, LOW = 296, TOP = 40, sy = (f) => LOW - f / 20000 * (LOW - TOP);
  svg.add('path', { d: `M${SX} ${TOP - 6}V${LOW}`, class: 'axis' });
  for (const v of [0, 5, 10, 15, 20]) { svg.add('path', { d: `M${SX} ${sy(v * 1000)}h-5`, class: 'axis' }); svg.add('text', { x: SX - 9, y: sy(v * 1000) + 4, class: 'end' }, v); }
  svg.add('text', { x: SX - 4, y: TOP - 18, class: 'middle' }, 'kN');
  const bar = svg.add('rect', { x: SX + 3, width: 14, class: 'a solid plain' });
  const mark = svg.add('path', { class: 'c bold' }), markText = svg.add('text', { class: 'c strong', x: SX + 34 });
  svg.add('path', { d: `M${SX} ${sy(SQUASH)}H${SX + 28}`, class: 'f bold' });
  svg.add('text', { x: SX + 34, y: sy(SQUASH) + 5 }, 'steel yields');
  const markWord = svg.add('text', { class: 'c', x: SX + 34 }, 'gives way');

  const top = () => BASE - long * M, head = () => top() - SPRING + down - 4;
  function draw() {
    const s = shorter(), l = long * M, y0 = top() + s, bow = 2 * Math.sqrt(s * l) / Math.PI, n = 30;
    // The shapes that Euler's equation has: half a wave, a whole one that starts level, or two halves.
    const f = [(q) => Math.sin(Math.PI * q), (q) => (1 - Math.cos(2 * Math.PI * q)) / 2, (q) => Math.sin(2 * Math.PI * q) / 2][ends];
    svg.set(rod, { d: Array.from({ length: n + 1 }, (_, k) => `${k ? 'L' : 'M'}${round(X + bow * f(k / n), 1)} ${round(BASE - (BASE - y0) * k / n, 1)}`).join('') });
    svg.show(straight, bow > 4);
    svg.set(straight, { d: `M${X} ${BASE}V${y0}` });
    fixed.forEach((e, i) => { svg.show(e, ends === 1); const y = i ? y0 : BASE, way = i ? 1 : -1; svg.set(e, { d: `M${X - 13} ${y}H${X - 5}V${y + way * 18}H${X - 13}ZM${X + 5} ${y}H${X + 13}V${y + way * 18}H${X + 5}Z` }); });
    pins.forEach((e, i) => { svg.show(e, ends !== 1); svg.set(e, { cx: X, cy: i ? y0 : BASE - 2 }); });
    holds.forEach((e, i) => { svg.show(e, ends === 2); const w = i ? 1 : -1, y = (BASE + y0) / 2; svg.set(e, { d: `M${X + w * 5} ${y}l${w * 12} -7v14Z` }); });
    const h = head(), a = h + 4, step = (y0 - 7 - a) / 8;
    let d = `M${X} ${a}`;
    for (let k = 0; k < 8; k++) d += `L${X + (k % 2 ? -13 : 13)} ${round(a + step * (k + 0.5), 1)}`;
    svg.set(spring, { d: `${d}L${X} ${round(y0 - 6, 1)}` });
    svg.set(plate, { d: `M${X - 20} ${round(h + 3, 1)}H${X + 20}` });
    for (const e of grip) svg.set(e, { cx: X, cy: h - 6 });
    svg.set(guide, { d: `M${X - 26} ${top() - SPRING - 6}V${y0 + 4}M${X + 26} ${top() - SPRING - 6}V${y0 + 4}` });
    svg.set(bar, { y: sy(force()), height: LOW - sy(force()) });
    const e = sy(euler()), seen = euler() < SQUASH;
    for (const q of [mark, markText, markWord]) svg.show(q, seen);
    svg.set(mark, { d: `M${SX} ${e}H${SX + 28}` });
    svg.set(markText, { y: e - 3 }, `${say(euler() / 1000, 1)} kN`);
    svg.set(markWord, { y: e + 13 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Push] ${say(force() / 1000, 2)} kN | ${bows() ? '[c:it bows out]' : 'it stands straight'}`);
  const press = (v) => { down = limit(snap(v, 0.5), 0, 54); };
  stage.handle({ at: () => [X, head() - 6], way: 'upright', to: (x, y) => press(y + 10 - top() + SPRING), axes: [{ label: 'How far the plate is pressed down', min: 0, max: 54, step: 0.5, get: () => down, set: press, say: () => `${say(force() / 1000, 2)} kN` }] });
  stage.slider({ label: 'Length', color: 'e', min: 0.5, max: 1, step: 0.05, get: () => long, set: (v) => { long = v; }, say: (v) => `${say(v)} m` });
  stage.choice({ label: 'How the rod is held', options: ENDS, get: () => ends, set: (i) => { ends = i; } });
  const solve = (l, e, d) => () => { [long, ends, down] = [l, e, d]; stage.update(); };
  return {
    checks: { gives: () => long === 1 && ends === 0 && shorter() > 8, half: () => Math.abs(long - 0.5) < 0.01 && ends === 0 && shorter() > 2, held: () => long === 1 && ends > 0 && shorter() > 2 },
    solve: { gives: solve(1, 0, 32), half: solve(0.5, 0, 52), held: solve(1, 1, 52) },
  };
});
