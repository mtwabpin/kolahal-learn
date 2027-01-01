// A flashlight cut open. Its way round has two places that can be open: the switch, and a strip of plastic between the batteries. The lamp needs both closed.
visual('primary-lamp-switch', (stage) => {
  const W = 360, H = 292, OUT = 72;
  // The switch: 0 is open, 1 is closed. The strip: how far it is pulled out, in units. At OUT it is out.
  let slid = 0, out = 0;
  const gaps = () => (slid < 1 ? 1 : 0) + (out < OUT ? 1 : 0), lit = () => gaps() === 0;

  const svg = stage.svg(W, H, 'A flashlight cut open, with two batteries, a lamp, a switch on top and a strip of plastic between the batteries');
  const beam = svg.add('path', { d: 'M294 54L358 26V194L294 166Z', class: 'b area plain' });
  svg.add('path', { d: 'M12 64H236L294 50V170L236 156H12Z', class: 'f area bold', style: 'fill-opacity:.12' });
  const glass = svg.add('circle', { cx: 258, cy: 110, r: 18 });
  const thread = svg.add('path', { d: 'M238 104H256l7 6-7 6H238', class: 'f bold' });
  svg.add('rect', { x: 222, y: 97, width: 20, height: 26, rx: 3, style: 'fill:var(--card)' });
  svg.add('rect', { x: 222, y: 97, width: 20, height: 26, rx: 3, class: 'f area bold' });
  // The metal strip along the top, with a gap under the switch.
  const LINE = 'stroke:var(--text)', GAP = [100, 146];
  svg.add('path', { d: `M20 110V78H${GAP[0]}M${GAP[1]} 78H232V97`, class: 'heavy', style: LINE });
  const bridge = svg.add('path', { class: 'e', style: 'stroke-width:7' });
  const cell = () => {
    const g = svg.group();
    g.add('rect', { x: 0, y: 84, width: 74, height: 56, rx: 6, class: 'd area bold' });
    g.add('rect', { x: 74, y: 102, width: 7, height: 16, rx: 1, class: 'd solid' });
    g.add('text', { x: 13, y: 135, class: 'strong middle' }, '−');
    g.add('text', { x: 61, y: 135, class: 'strong middle' }, '+');
    return g;
  };
  const back = cell(), front = cell(), spring = svg.add('path', { class: 'bold', style: LINE });
  svg.set(front.root, { transform: 'translate(140 0)' });
  const dots = svg.add('path', { d: 'M221 110H238V104H256l7 6-7 6H242V97H232V78H20V110H221', class: 'a' });
  const strip = svg.add('rect', { x: 131, width: 8, height: 92, rx: 2, class: 'c solid' });
  const stripName = svg.add('text', { x: 160, class: 'c strong' }, 'plastic');
  const pullGrip = [svg.add('circle', { cx: 135, r: 20, class: 'c halo' }), svg.add('circle', { cx: 135, r: 12, class: 'c grip' })];
  const stem = svg.add('path', { class: 'e heavy' }), knob = [svg.add('circle', { cy: 38, r: 20, class: 'e halo' }), svg.add('circle', { cy: 38, r: 12, class: 'e grip' })];
  const knobName = svg.add('text', { y: 43, class: 'e strong' }, 'switch');
  const knobAt = () => [88 + 34 * slid, 38], stripAt = () => [135, 192 + out];
  let moved = 0;

  function draw() {
    const on = lit(), [x] = knobAt(), y = stripAt()[1];
    svg.show(beam, on);
    svg.set(glass, { class: on ? 'b area bold' : 'f bold' });
    svg.set(thread, { class: on ? 'b bold' : 'f bold' });
    svg.set(bridge, { d: `M${x - 30} 72H${x + 32}` });
    svg.set(stem, { d: `M${x} 50V70` });
    for (const g of knob) svg.set(g, { cx: x });
    svg.set(knobName, { x: x + 28 });
    svg.set(strip, { y: y - 104 });
    svg.set(stripName, { y: y + 5 });
    for (const g of pullGrip) svg.set(g, { cy: y });
    // The spring pushes the battery forward as soon as nothing is between the two.
    const from = y - 104 > 120 ? 58 : 50;
    svg.set(back.root, { transform: `translate(${from} 0)` });
    svg.set(spring, { d: `M20 110${Array.from({ length: 6 }, (_, i) => `L${round(20 + (from - 20) * (i + 0.5) / 6, 1)} ${i % 2 ? 126 : 94}`).join('')}L${from} 110` });
    svg.show(dots, on);
    if (on) svg.set(dots, { style: `stroke-width:8;stroke-dasharray:.1 17.9;stroke-dashoffset:${-moved}` });
  }
  const motion = stage.motion((s) => { moved = (moved + s * 45) % 18; draw(); }, { go: false, held: false });
  const look = () => { if (!lit()) motion.rest(); else if (!motion.on && !stage.calm) motion.go(); };
  const slide = (v) => { slid = v > 0.75 ? 1 : v < 0.2 ? 0 : v; look(); };
  const draft = (v) => { out = v > OUT - 12 ? OUT : v < 8 ? 0 : v; look(); };
  stage.drawn(draw);
  stage.numbers(() => `Gaps: ${gaps()} | The lamp ${lit() ? 'lights up' : 'is dark'}`);
  stage.handle({
    at: knobAt, way: 'sideways', to: (x) => slide((x - 88) / 34),
    axes: [{ label: 'Switch', min: 0, max: 1, step: 1, get: () => slid, set: slide, say: (v) => (v === 1 ? 'closed' : 'open') }],
  });
  stage.handle({
    at: stripAt, way: 'upright', to: (x, y) => draft(y - 192),
    axes: [{ label: 'Strip of plastic', min: 0, max: OUT, step: OUT, get: () => out, set: draft, say: (v) => (v === OUT ? 'pulled out' : 'between the batteries') }],
  });
  const set = (a, b) => () => { slide(a); draft(b); stage.update(); };
  return {
    checks: { slide: () => slid === 1 && out < OUT, light: lit, one: () => gaps() === 1 && (slid === 0 || out === 0) },
    solve: { slide: set(1, 0), light: set(1, OUT), one: set(0, OUT) },
  };
});
