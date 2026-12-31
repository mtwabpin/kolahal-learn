// Electrolysis: a finger turns the crank of a generator, which pushes electrons through water. Each turn is four of
// them: two molecules of hydrogen on one side, one of oxygen on the other.
visual('chemistry-crank-splits-water', (stage) => {
  const EACH = 4, MOST = 3;
  let turns = 0, most = 0;
  const electrons = () => Math.floor(turns * EACH + 1e-6), hydrogen = () => Math.floor(electrons() / 2), oxygen = () => Math.floor(electrons() / 4);

  const CX = 292, CY = 118, ARM = 46, TUBES = [66, 166], TOP = 26, ROW = 21, BOTTOM = 246;
  const svg = stage.svg(360, 312, 'Two tubes full of water over two plates, and a generator with a crank');
  svg.add('rect', { x: 14, y: 190, width: 206, height: 84, rx: 6, class: 'plain', style: 'fill:var(--info);fill-opacity:.13' });
  svg.add('path', { d: 'M14 172V268q0 6 6 6h194q6 0 6 -6V172', class: 'f bold' });
  const water = TUBES.map((x) => svg.add('rect', { x: x - 26, width: 52, class: 'plain', style: 'fill:var(--info);fill-opacity:.2' }));
  // From the right plate into the generator, and from there to the left plate, as the electrons go.
  const PATH = [[TUBES[1], 240], [TUBES[1], 292], [CX + 14, 292], [CX + 14, CY], [CX - 14, CY], [CX - 14, 302], [TUBES[0], 302], [TUBES[0], 240]];
  svg.add('path', { d: `M${PATH.slice(0, 4).join('L')}`, class: 'f' });
  svg.add('path', { d: `M${PATH.slice(4).join('L')}`, class: 'f' });
  const moving = svg.group();
  for (const x of TUBES) {
    svg.add('path', { d: `M${x - 26} ${BOTTOM}V${TOP + 8}q0 -8 8 -8h36q8 0 8 8V${BOTTOM}`, class: 'f bold' });
    svg.add('rect', { x: x - 5, y: 206, width: 10, height: 36, rx: 2, style: 'fill:var(--text);stroke:none' });
  }
  svg.add('text', { x: TUBES[0], y: 16, class: 'c strong middle' }, 'hydrogen');
  svg.add('text', { x: TUBES[1], y: 16, class: 'a strong middle' }, 'oxygen');
  svg.add('text', { x: TUBES[0] + 17, y: 228, class: 'strong middle', style: 'font-size:20px' }, '−');
  svg.add('text', { x: TUBES[1] + 17, y: 228, class: 'strong middle', style: 'font-size:20px' }, '+');
  const gas = svg.group();
  svg.add('circle', { cx: CX, cy: CY, r: ARM + 14, class: 'f', style: 'fill:var(--card)' });
  svg.add('text', { x: CX, y: CY - ARM - 24, class: 'middle' }, 'generator');
  const arm = svg.add('line', { x1: CX, y1: CY, class: 'e heavy' });
  svg.add('circle', { cx: CX, cy: CY, r: 6, class: 'e solid plain' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const angle = () => (turns - 0.25) * TAU, hand = () => [CX + ARM * Math.cos(angle()), CY + ARM * Math.sin(angle())];
  const pieces = PATH.slice(1).map((q, i) => ({ p: PATH[i], q, long: Math.hypot(q[0] - PATH[i][0], q[1] - PATH[i][1]) })), ALL = pieces.reduce((s, p) => s + p.long, 0);
  function along(s) {
    for (const { p, q, long } of pieces) { if (s <= long) return [p[0] + (q[0] - p[0]) * s / long, p[1] + (q[1] - p[1]) * s / long]; s -= long; }
    return PATH.at(-1);
  }
  stage.drawn(() => {
    most = Math.max(most, turns);
    moving.clear();
    gas.clear();
    for (let k = 0; k < 14; k++) {
      const [cx, cy] = along((k + turns * EACH) % 14 / 14 * ALL);
      if (cy > 246) moving.add('circle', { cx, cy, r: 4.5, class: 'b dot', style: 'stroke-width:1' });
    }
    [hydrogen(), oxygen()].forEach((n, i) => {
      for (let k = 0; k < n; k++) {
        const x = TUBES[i] + (k % 2 ? 12 : -12), y = TOP + 13 + k * ROW, r = i ? 6.5 : 5;
        for (const s of [-1, 1]) gas.add('circle', { cx: x + s * r * 0.8, cy: y, r, class: `${i ? 'a' : 'c'} dot`, style: 'stroke-width:1' });
      }
      const level = TOP + (n ? 4 + n * ROW : 1);
      svg.set(water[i], { y: level, height: BOTTOM - level });
      if (n) gas.add('line', { x1: TUBES[i] - 25, x2: TUBES[i] + 25, y1: level, y2: level, class: 'a' });
    });
    const [x, y] = hand();
    svg.set(arm, { x2: x, y2: y });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const set = (v) => { turns = limit(v, 0, MOST); };
  stage.handle({
    at: hand,
    to: (x, y) => {
      const by = Math.atan2(y - CY, x - CX) - angle(), part = Math.atan2(Math.sin(by), Math.cos(by)) / TAU;
      // At either end the crank stops. A finger that goes on round it doesn't turn it the other way.
      if ((turns === MOST && part < -0.25) || (turns === 0 && part > 0.25)) return;
      set(turns + part);
    },
    axes: [{ label: 'Turns of the crank', min: 0, max: MOST, step: 0.25, get: () => turns, set, say: (v) => say(v, 2) }],
  });
  stage.numbers(() => `[b:electrons]: **${electrons()}** | [c:H₂]: **${hydrogen()}** | [a:O₂]: **${oxygen()}**`);
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { one: () => oxygen() === 1, full: () => hydrogen() === 6, back: () => most >= 1 && electrons() === 0 },
    solve: { one: go(1.05), full: go(3), back: go(0) },
  };
});
