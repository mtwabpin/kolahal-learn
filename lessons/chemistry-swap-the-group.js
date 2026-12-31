// The groups of carbon compounds: two carbons with a free bond, and five things to hang on it. A glass of water with an
// indicator in it, and a scale, show what the substance is like.
visual('chemistry-swap-the-group', (stage) => {
  // boils in °C. water: what happens in the glass at 20 °C.
  const GROUPS = [
    { tile: 'H', name: 'ethane', kind: 'an alkane', boils: -89, smell: 'has no smell', water: 'gas' },
    { tile: 'OH', name: 'ethanol', kind: 'an alcohol', boils: 78, smell: 'the alcohol in wine', water: 'mixes' },
    { tile: 'COOH', name: 'propanoic acid', kind: 'an acid', boils: 141, smell: 'smells of sweat', water: 'acid' },
    { tile: 'NH₂', name: 'ethylamine', kind: 'an amine', boils: 17, smell: 'smells of ammonia', water: 'base' },
    { tile: 'OCOCH₃', name: 'ethyl ethanoate', kind: 'an ester', boils: 77, smell: 'smells of pear drops', water: 'floats' },
  ];
  const LOOKS = { gas: ['d', 'bubbles away'], mixes: ['d', 'mixes, green: neutral'], acid: ['c', 'mixes, red: acidic'], base: ['a', 'mixes, blue: basic'], floats: ['d', 'most of it floats'] };
  const SLOT = [226, 27], TRAY = 302, T = (v) => 32 + (v + 100) * 1.2, GLASS = [18, 62, 150, 142];
  let on = 0, drag = null;
  const home = (i) => [40 + 70 * i, TRAY], at = (i) => (drag?.i === i ? drag.p : i === on ? SLOT : home(i));
  function settle() {
    if (!drag || stage.held) return;
    const [x, y] = drag.p;
    if (Math.hypot(x - SLOT[0], y - SLOT[1]) < 60) on = drag.i;
    drag = null;
  }

  const svg = stage.svg(360, 326, 'Two carbon atoms with a group on them, a glass of water that the substance is poured into, and a scale with its boiling point');
  const [gx, gy, gw, gh] = GLASS, LEVEL = gy + 48;
  svg.add('text', { x: 184, y: 32, class: 'strong end' }, 'CH₃ – CH₂ –');
  svg.add('rect', { x: SLOT[0] - 34, y: SLOT[1] - 19, width: 68, height: 38, rx: 10, class: 'axis dashed' });
  const water = svg.add('rect', { x: gx, y: LEVEL, width: gw, height: gy + gh - LEVEL }), inside = svg.group();
  svg.add('path', { d: `M${gx} ${gy + 6}V${gy + gh - 8}q0 8 8 8H${gx + gw - 8}q8 0 8 -8V${gy + 6}`, class: 'axis bold' });
  const words = [84, 104, 136, 156].map((y, i) => svg.add('text', { x: 186, y, class: i ? '' : 'strong', style: i > 1 ? 'fill:var(--text)' : null }));
  // The scale of temperatures.
  svg.add('line', { x1: T(-100), x2: T(150), y1: 240, y2: 240, class: 'axis' });
  for (const [v, text] of [[-100, '−100 °C'], [20, '20: room'], [100, '100: water boils']]) {
    svg.add('line', { x1: T(v), x2: T(v), y1: 234, y2: 246, class: 'axis' });
    svg.add('text', { x: v < 0 ? 14 : T(v), y: 262, class: v < 0 ? '' : 'middle' }, text);
  }
  const mark = svg.add('circle', { cy: 240, r: 8, class: 'e dot' }), boils = svg.add('text', { y: 225, class: 'e middle' });
  const tiles = svg.group();
  function draw() {
    settle();
    const g = GROUPS[on], [color, does] = LOOKS[g.water];
    [g.name, g.kind, g.smell, does].forEach((text, i) => svg.set(words[i], {}, text));
    svg.set(water, { class: `${color} area plain` });
    inside.clear();
    if (g.water === 'floats') {
      inside.add('rect', { x: gx, y: LEVEL - 24, width: gw, height: 24, class: 'b area' });
    } else if (g.water === 'gas') {
      [[40, 170, 5], [66, 140, 6], [98, 180, 5], [122, 128, 7], [84, 96, 8], [140, 160, 5], [56, 82, 9], [128, 74, 9]].forEach(([x, y, r]) => inside.add('circle', { cx: x, cy: y, r, class: 'b area' }));
    } else {
      // Spread evenly in all of the water.
      for (let i = 0; i < 26; i++) inside.add('circle', { cx: gx + 10 + (i * 0.75488 % 1) * (gw - 20), cy: LEVEL + 9 + (i * 0.56984 % 1) * (gh - 66), r: 3.5, class: 'b solid plain' });
    }
    svg.set(mark, { cx: T(g.boils) });
    svg.set(boils, { x: limit(T(g.boils), 70, 290) }, `boils at ${say(g.boils)} °C`);
    tiles.clear();
    GROUPS.map((_, i) => i).sort((a, b) => (drag?.i === a) - (drag?.i === b)).forEach((i) => {
      const [x, y] = at(i), look = i === on ? 'e' : 'b';
      tiles.add('rect', { x: x - 32, y: y - 17, width: 64, height: 34, rx: 9, style: 'fill:var(--card)' });
      tiles.add('rect', { x: x - 32, y: y - 17, width: 64, height: 34, rx: 9, class: `${look} bold area` });
      tiles.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, GROUPS[i].tile);
    });
  }
  stage.drawn(draw);
  GROUPS.forEach((g, i) => stage.handle({
    at: () => at(i), to: (x, y) => { drag = { i, p: [limit(x, 34, 326), limit(y, 20, 306)] }; },
    axes: [{ label: `${g.tile}: ${g.kind}`, min: 0, max: 1, step: 1, get: () => Number(on === i), set: (v) => { drag = null; if (v > 0.5) on = i; }, say: (v) => (v ? 'on the carbons' : 'below') }],
  }));
  const go = (i) => () => { drag = null; on = i; stage.update(); }, has = (i) => () => on === i && !drag;
  return { checks: { red: has(2), blue: has(3), layer: has(4), neutral: has(1) }, solve: { red: go(2), blue: go(3), layer: go(4), neutral: go(1) } };
});
