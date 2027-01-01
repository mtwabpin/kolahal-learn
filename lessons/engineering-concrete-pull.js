// A block of concrete in a testing machine. A finger presses its upper plate down or pulls it up, until the block breaks: far down one way, and at once the other way.
visual('engineering-concrete-pull', (stage) => {
  // 100 by 100 mm. Mean strengths of the class C30/37, in MPa, pull counted as +. Four bars of 12 mm, of steel that yields at 500 MPa.
  const SIDE = 100, PRESS = 38, PULL = 2.9, YIELD = 500, BARS = 4 * Math.PI * 36, EC = 33000, ES = 200000, AREA = SIDE * SIDE;
  let force = 0, kind = 0, broken = 0, cracked = false; // kN. broken: −1 crushed, 1 torn
  /** The forces at which it cracks, tears and is crushed. Before the crack steel and concrete share the force by their stiffness. */
  const crack = () => PULL * (AREA - (kind ? BARS : 0) + (kind ? BARS * ES / EC : 0)) / 1000, tear = () => (kind ? BARS * YIELD / 1000 : crack());
  // At the strain where concrete is strongest, 0.0022, the steel is at 440 MPa.
  const crush = () => (PRESS * (AREA - (kind ? BARS : 0)) + (kind ? BARS * 440 : 0)) / 1000;

  const W = 360, H = 318, MID = 118, SCALE = 0.27, BASE = 276, HIGH = 130, svg = stage.svg(W, H, 'A block of concrete between two plates, and a scale for the force on it');
  const Y = (f) => MID - f * SCALE;
  svg.add('path', { d: `M60 ${BASE + 14}H226`, class: 'f heavy' });
  for (const x of [74, 212]) svg.add('path', { d: `M${x} ${BASE + 14}V40`, class: 'f bold' });
  const head = svg.add('path', { class: 'f bold' }), plates = [0, 1].map(() => svg.add('rect', { x: 92, width: 102, height: 11, rx: 2, class: 'f solid plain' }));
  const steel = svg.add('path', { class: 'e bold', style: 'fill:none' }), parts = [0, 1].map(() => svg.add('path', { class: 'f area' })), cracks = svg.add('path', { class: 'c bold', style: 'fill:none' });
  const arrow = svg.arrow('a heavy');
  // The scale: up is pull, down is press.
  svg.add('path', { d: `M262 ${Y(260)}V${Y(-600)}`, class: 'axis' });
  const band = [svg.add('rect', { x: 255, width: 14, class: 'd area plain' })], limits = [0, 1, 2].map(() => [svg.add('path', { class: 'c bold' }), svg.add('text', { x: 282, class: 'c' })]);
  svg.add('path', { d: `M252 ${Y(0)}H272`, class: 'axis' });
  svg.add('text', { x: 246, y: Y(0) + 5, class: 'end' }, '0');
  svg.add('text', { x: 262, y: 30, class: 'middle strong c' }, 'pull');
  svg.add('text', { x: 262, y: 300, class: 'middle strong a' }, 'press');
  const halo = svg.add('circle', { cx: 262, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 262, r: 8, class: 'b grip' }), said = svg.add('text', { x: 143, y: 24, class: 'middle strong' });
  const zigzag = [[0, 3], [12, -3], [26, 4], [40, -2], [55, 3], [70, -4], [84, 1]];

  function draw() {
    // The change of length is drawn a few hundred times too large.
    const move = broken === 1 ? 20 : broken === -1 ? -16 : force > 0 ? (cracked ? 4 + force * 0.02 : force * 0.03) : force * 0.02;
    const top = BASE - HIGH - move, l = 101, r = 185, m = BASE - HIGH / 2, bulge = broken === -1 ? 9 : 0;
    svg.set(plates[0], { y: top - 11 });
    svg.set(plates[1], { y: BASE });
    svg.set(head, { d: `M143 ${top - 11}V46M74 46H212` });
    const jag = (y, back) => (back ? [...zigzag].reverse() : zigzag).map(([x, d]) => `L${l + x} ${round(y + d, 1)}`).join('');
    const open = cracked || broken === 1;
    if (open) {
      const gap = broken === 1 && !kind ? 20 : Math.max(3, move);
      svg.set(parts[0], { d: `M${l} ${top}H${r}V${m - gap}${jag(m - gap, true)}Z` });
      svg.set(parts[1], { d: `M${l} ${BASE}H${r}V${m}${jag(m, true)}Z` });
    } else {
      svg.set(parts[0], { d: `M${l} ${top}Q${l - bulge * 2} ${m} ${l} ${BASE}H${r}Q${r + bulge * 2} ${m} ${r} ${top}Z` });
      svg.set(parts[1], { d: '' });
    }
    svg.set(steel, { d: !kind ? '' : [112, 133, 153, 174].map((x, i) => (broken === 1 ? `M${x} ${BASE - 4}V${m + 2}M${x} ${m - 18}V${top + 4}` : broken === -1 ? `M${x} ${BASE - 4}Q${x + (i < 2 ? -14 : 14)} ${m} ${x} ${top + 4}` : `M${x} ${BASE - 4}V${top + 4}`)).join('') });
    svg.set(cracks, { d: broken === -1 ? `M110 ${top + 6}L124 ${top + 34}L117 ${m}L130 ${BASE - 30}L124 ${BASE - 6}M176 ${top + 8}L160 ${top + 40}L170 ${m + 6}L156 ${BASE - 26}L164 ${BASE - 5}M143 ${top + 14}L147 ${m - 8}L140 ${m + 18}` : '' });
    arrow.to(226, force > 0 ? 110 + force * 0.1 : 76, 226, force > 0 ? 110 - force * 0.2 - 8 : 84 - force * 0.1, 10);
    arrow.show(Math.abs(force) > 1 && !broken);
    for (const e of [arrow.line, arrow.head]) e.setAttribute('class', `${force > 0 ? 'c' : 'a'} ${e === arrow.head ? 'solid' : 'heavy'}`);
    const marks = kind ? [[tear(), 'tears'], [crack(), 'cracks'], [-crush(), 'crushed']] : [[tear(), 'tears'], null, [-crush(), 'crushed']];
    svg.set(band[0], { y: Y(tear()), height: Y(-crush()) - Y(tear()) });
    limits.forEach(([line, text], i) => {
      const g = marks[i];
      svg.show(line, !!g); svg.show(text, !!g);
      if (g) { svg.set(line, { d: `M253 ${Y(g[0])}H277` }); svg.set(text, { y: Y(g[0]) + 5 }, `${g[1]} ${Math.round(Math.abs(g[0]))}`); }
    });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(force) });
    svg.set(said, {}, broken === 1 ? 'torn' : broken === -1 ? 'crushed' : cracked ? 'cracked, and holds' : force > 1 ? 'pulled' : force < -1 ? 'pressed' : 'no force');
  }
  stage.drawn(draw);
  let last = 0;
  stage.numbers(() => `${broken ? 'It broke at' : 'Force'} ${Math.round(Math.abs(broken ? last : force))} kN | [e:as much as] ${say(Math.abs(broken ? last : force) / 9.81, 1)} t weigh`);
  const set = (v) => {
    if (broken) return;
    force = limit(snap(v, 1), -600, 260);
    if (force > crack() && kind) cracked = true;
    if (force >= tear()) { last = tear(); broken = 1; } else if (force <= -crush()) { last = -crush(); broken = -1; }
    if (broken) force = 0;
  };
  const again = () => { [force, broken, cracked, last] = [0, 0, false, 0]; };
  stage.handle({ at: () => [262, Y(force)], to: (x, y) => set((MID - y) / SCALE), way: 'upright', axes: [{ label: 'Force, pull is plus', min: -600, max: 260, step: 1, get: () => force, set, say: (v) => `${say(v)} kN` }] });
  stage.choice({ label: 'What is in the block', options: ['Concrete only', 'With 4 steel bars'], get: () => kind, set: (i) => { kind = i; again(); } });
  stage.buttons([['New block', again]]);
  const solve = (k, f) => () => { kind = k; again(); set(f); stage.update(); };
  return {
    checks: { press: () => broken === -1 && !kind, pull: () => broken === 1 && !kind, steel: () => !stage.held && kind === 1 && !broken && force > 149 },
    solve: { press: solve(0, -381), pull: solve(0, 30), steel: solve(1, 160) },
    film: {
      press: async (f) => { await f.set(0, -385); await f.wait(1.2); },
      pull: async (f) => { await f.press('New block'); await f.set(0, 40); await f.wait(1.2); },
      steel: async (f) => { await f.set(1, 1); await f.set(0, 160); await f.wait(1); },
    },
  };
});
