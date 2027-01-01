// The things on a table, and the plan of them in signs. Carry the lamp around, and the plan stays as it is. Turn the battery, or close the switch, and it changes.
visual('primary-lamp-signs', (stage) => {
  const W = 360, H = 330, BATTERY = [180, 46], SWITCH = [150, 128], ARM = 60, MOST = 40, SIDES = [110, 250];
  // The lamp on the table, which way round the battery lies (1: its + to the right), and how far the switch is open, in degrees.
  let lampX = 304, lampY = 82, turned = 1, open = 34, moved = 0;
  const closed = () => open === 0;
  const free = (x, y) => [x + ARM * Math.cos(open * TAU / 360), y - ARM * Math.sin(open * TAU / 360)];

  const svg = stage.svg(W, H, 'Above: a battery, a lamp and a switch on a table, joined by wires. Below: the plan of them, drawn in signs');
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: 160, rx: 16, class: 'b area plain', style: 'fill-opacity:.1' });
  svg.add('text', { x: 14, y: 23 }, 'the table');
  svg.add('text', { x: 14, y: 187 }, 'the plan');
  const wires = svg.add('path', { class: 'f', style: 'stroke-width:5' });
  const dots = svg.add('path', { class: 'a' });
  // The battery.
  svg.add('rect', { x: BATTERY[0] - 38, y: BATTERY[1] - 17, width: 76, height: 34, rx: 6, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: BATTERY[0] - 38, y: BATTERY[1] - 17, width: 76, height: 34, rx: 6, class: 'd area bold' });
  const nub = svg.add('rect', { y: BATTERY[1] - 7, width: 8, height: 14, rx: 2, class: 'd solid' });
  const signs = [1, -1].map((s) => svg.add('text', { y: BATTERY[1] + 7, class: 'strong middle', style: 'font-size:20px' }, s > 0 ? '+' : '−'));
  // The switch: a lever on a board.
  svg.add('rect', { x: SWITCH[0] - 12, y: SWITCH[1] - 2, width: ARM + 24, height: 16, rx: 5, class: 'f area' });
  const lever = svg.add('path', { class: 'heavy', style: 'stroke:var(--text);stroke-width:5' });
  for (const x of [SWITCH[0], SWITCH[0] + ARM]) svg.add('circle', { cx: x, cy: SWITCH[1], r: 5, class: 'f dot' });
  const leverGrip = [svg.add('circle', { r: 20, class: 'e halo' }), svg.add('circle', { r: 12, class: 'e grip' })];
  // The lamp.
  const lamp = svg.group(), star = (r1, r2) => Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * TAU, c = Math.cos(a), s = Math.sin(a); return `M${round(r1 * c, 1)} ${round(r1 * s, 1)}L${round(r2 * c, 1)} ${round(r2 * s, 1)}`; }).join('');
  const rays = lamp.add('path', { d: star(25, 33), class: 'b bold' });
  lamp.add('circle', { r: 19, style: 'fill:var(--card);stroke:none' });
  const glass = lamp.add('circle', { r: 19 });
  lamp.add('path', { d: 'M-19 0h9l4-8 5 16 5-16 5 16 2-8h8', class: 'bold' });
  lamp.add('circle', { r: 24, class: 'e halo' });

  // The plan: a battery in its upper side, the lamp in its right side, the switch in its lower side.
  const L = 62, R = 292, T = 206, B = 304, MY = (T + B) / 2, CX = (L + R) / 2, PS = CX - ARM / 2;
  const INK = 'stroke:var(--text);stroke-width:2.5';
  svg.add('path', { d: `M${CX - 6} ${T}H${L}V${B}H${PS}M${PS + ARM} ${B}H${R}V${T}H${CX + 6}`, style: INK });
  const planDots = svg.add('path', { class: 'a' });
  svg.add('circle', { cx: R, cy: MY, r: 19, style: 'fill:var(--card);stroke:none' });
  const planGlass = svg.add('circle', { cx: R, cy: MY, r: 19 });
  const c = 19 * Math.SQRT1_2;
  svg.add('path', { d: `M${R - c} ${MY - c}l${2 * c} ${2 * c}M${R - c} ${MY + c}l${2 * c} ${-2 * c}`, style: INK });
  const planRays = svg.add('path', { d: star(25, 33), class: 'b bold', transform: `translate(${R} ${MY})` });
  const long = svg.add('path', { class: 'd heavy' }), short = svg.add('path', { class: 'd', style: 'stroke-width:7;stroke-linecap:butt' });
  const plus = svg.add('text', { y: T - 11, class: 'd strong middle', style: 'font-size:18px' }, '+');
  svg.add('text', { x: CX, y: T + 36, class: 'middle' }, 'battery');
  svg.add('text', { x: R - 40, y: MY + 5, class: 'end' }, 'lamp');
  svg.add('text', { x: CX, y: B + 19, class: 'middle' }, 'switch');
  const planLever = svg.add('path', { style: INK });
  for (const x of [PS, PS + ARM]) svg.add('circle', { cx: x, cy: B, r: 4, class: 'dot' });

  function draw() {
    const on = closed(), [bx, by] = BATTERY, [sx, sy] = SWITCH, right = lampX > 180;
    const a = [bx + (turned > 0 ? 46 : 38), by], b = [bx - (turned > 0 ? 38 : 46), by];
    // From the battery's right end to the lamp, from the lamp to the switch's right end, and from its left end back to the battery.
    const first = right ? `C${a[0] + 34} ${by} ${lampX} ${lampY - 60} ${lampX} ${lampY - 19}` : `C${a[0] + 60} ${by + 48} ${lampX + 90} ${lampY + 26} ${lampX + 19} ${lampY}`;
    const second = right ? `M${lampX} ${lampY + 19}C${lampX} ${sy + 10} ${sx + ARM + 40} ${sy} ${sx + ARM} ${sy}` : `M${lampX} ${lampY + 19}C${lampX} ${sy + 32} ${sx + ARM + 76} ${sy + 38} ${sx + ARM} ${sy}`;
    const third = right ? `M${sx} ${sy}C${sx - 90} ${sy} ${b[0] - 70} ${by} ${b.join(' ')}` : `M${sx} ${sy}C${sx - 40} ${sy - 10} ${b[0] - 30} ${by + 20} ${b.join(' ')}`;
    const path = `M${a.join(' ')}${first}${second}${third}`, [fx, fy] = free(sx, sy), [px, py] = free(PS, B);
    svg.set(wires, { d: path });
    svg.set(nub, { x: turned > 0 ? bx + 38 : bx - 46 });
    signs.forEach((s, i) => svg.set(s, { x: bx + (i ? -22 : 22) * turned }));
    svg.set(lever, { d: `M${sx} ${sy}L${fx} ${fy}` });
    for (const g of leverGrip) svg.set(g, { cx: fx, cy: fy });
    svg.set(lamp.root, { transform: `translate(${lampX} ${lampY})` });
    for (const g of [glass, planGlass]) svg.set(g, { class: on ? 'b area bold' : 'bold', style: on ? 'fill-opacity:.5;stroke:var(--text)' : 'stroke:var(--text)' });
    for (const r of [rays, planRays]) svg.show(r, on);
    svg.set(long, { d: `M${CX + 6 * turned} ${T - 21}v42`, style: 'stroke-width:3' });
    svg.set(short, { d: `M${CX - 6 * turned} ${T - 11}v22` });
    svg.set(plus, { x: CX + 22 * turned });
    svg.set(planLever, { d: `M${PS} ${B}L${px} ${py}` });
    for (const e of [dots, planDots]) svg.show(e, on);
    if (!on) return;
    const style = (wide, gap) => `stroke-width:${wide};stroke-dasharray:.1 ${gap - 0.1};stroke-dashoffset:${-moved * turned}`;
    svg.set(dots, { d: `${path}M${sx + ARM} ${sy}H${sx}`, style: style(7, 18) });
    svg.set(planDots, { d: `M${CX + 8} ${T}H${R}V${MY - 19}M${R} ${MY + 19}V${B}H${L}V${T}H${CX - 8}`, style: style(7, 18) });
  }
  const motion = stage.motion((s) => { moved = (moved + s * 40) % 18; draw(); }, { go: false, held: false });
  const look = () => { if (!closed()) motion.rest(); else if (!motion.on && !stage.calm) motion.go(); };
  const swing = (v) => { open = v < 9 ? 0 : Math.min(v, MOST); look(); };
  // The battery and the switch lie in the middle, so the lamp goes from one side to the other in one step.
  const carry = (x, y) => { lampX = x < 180 ? limit(x, 46, SIDES[0]) : limit(x, SIDES[1], 314); lampY = limit(y, 62, 112); };
  stage.drawn(draw);
  stage.numbers(() => `The switch is ${closed() ? 'closed' : 'open'} | The lamp ${closed() ? 'lights up' : 'is dark'}`);
  stage.handle({
    at: () => free(...SWITCH), to: (x, y) => swing(Math.atan2(SWITCH[1] - y, Math.max(x - SWITCH[0], 1)) * 360 / TAU),
    axes: [{ label: 'Switch', min: 0, max: MOST, step: MOST, get: () => open, set: swing, say: (v) => (v ? 'open' : 'closed') }],
  });
  stage.handle({
    at: () => [lampX, lampY], to: carry,
    axes: [
      { label: 'Lamp, left or right of the battery', min: 46, max: 314, step: 134, get: () => lampX, set: (v) => carry(v, lampY), say: () => (lampX < 180 ? 'left' : 'right') },
      { label: 'Lamp, up and down', min: 62, max: 112, step: 5, get: () => lampY, set: (v) => carry(lampX, v) },
    ],
  });
  stage.buttons([['Turn the battery round', () => { turned = -turned; }]]);
  const set = (f) => () => { f(); stage.update(); };
  return {
    checks: { close: closed, carry: () => lampX <= SIDES[0], turn: () => turned < 0 },
    solve: { close: set(() => swing(0)), carry: set(() => carry(56, 90)), turn: set(() => { turned = -1; }) },
    film: { turn: async (film) => { await film.press('Turn the battery round', 1.5); } },
  };
});
