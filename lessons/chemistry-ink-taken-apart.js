// Paper chromatography: a finger lets the water climb in the paper, and each dye comes along for its own part of the way.
// A ruler measures how far.
visual('chemistry-ink-taken-apart', (stage) => {
  // rf: which part of the water's way a dye goes. They are made up, as real ones depend on the paper.
  const DYES = { Y: { rf: 0.9, color: 'b' }, B: { rf: 0.6, color: 'a' }, R: { rf: 0.3, color: 'c' }, '?': { rf: 0.45, color: 'c' } };
  const INKS = [['Green', 'YB'], ['Brown', 'YBR'], ['Black', 'YB?']];
  const LANES = [['Y', 88], ['R', 136], ['B', 184]], PEN = 248, LINE = 262, CM = 22, Y = (cm) => LINE - cm * CM;
  let ink = 0, front = 2, ruler = 1;
  const way = (dye) => DYES[dye].rf * front;
  const on = (dye) => Math.abs(ruler - way(dye)) <= 0.16;

  const svg = stage.svg(360, 312, 'A sheet of paper that stands in water, with spots of dye in four lanes');
  svg.add('rect', { x: 52, y: 26, width: 236, height: 262, rx: 3, style: 'fill:var(--tile);stroke:var(--muted)' });
  const wet = svg.add('rect', { x: 52, width: 236, class: 'plain', style: 'fill:var(--info);fill-opacity:.16' });
  svg.add('rect', { x: 34, y: 278, width: 272, height: 24, rx: 5, class: 'a area' });
  svg.add('text', { x: 170, y: 295, class: 'middle' }, 'water');
  svg.add('line', { x1: 52, x2: 288, y1: LINE, y2: LINE, class: 'f dashed' });
  for (const [dye, x] of LANES) svg.add('text', { x, y: 17, class: `${DYES[dye].color} strong middle` }, dye);
  svg.add('text', { x: PEN, y: 17, class: 'strong middle' }, 'pen');
  const edge = svg.add('line', { x1: 52, x2: 322, class: 'a bold' }), measure = svg.add('line', { x1: 22, x2: 288, class: 'e dashed bold' });
  const spots = svg.group(), grips = svg.group();
  stage.drawn(() => {
    svg.set(wet, { y: Y(front), height: 278 - Y(front) });
    svg.set(edge, { y1: Y(front), y2: Y(front) });
    svg.set(measure, { y1: Y(ruler), y2: Y(ruler) });
    spots.clear();
    grips.clear();
    const spot = (dye, x) => {
      const cy = Y(way(dye));
      spots.add('ellipse', { cx: x, cy, rx: 14, ry: 10, class: `${DYES[dye].color} solid plain`, style: 'fill-opacity:.75' });
      // Letters only when the spots of a pen are apart.
      if (x !== PEN || front >= 7) spots.add('text', { x, y: cy + 4.5, class: 'middle on' }, dye);
    };
    for (const [dye, x] of LANES) spot(dye, x);
    for (const dye of INKS[ink][1]) spot(dye, PEN);
    for (const [cx, cy, c] of [[322, Y(front), 'a'], [22, Y(ruler), 'e']]) {
      grips.add('circle', { cx, cy, r: 14, class: `${c} halo` });
      grips.add('circle', { cx, cy, r: 8, class: `${c} grip` });
    }
  });
  const climb = (v) => { front = limit(snap(v, 0.5), 0.5, 10); }, hold = (v) => { ruler = limit(snap(v, 0.1), 0, 10); };
  const cm = (v) => `${say(v, 1)} cm`;
  stage.handle({ at: () => [322, Y(front)], way: 'upright', to: (x, y) => climb((LINE - y) / CM), axes: [{ label: 'How far the water has climbed', min: 0.5, max: 10, step: 0.5, get: () => front, set: climb, say: cm }] });
  stage.handle({ at: () => [22, Y(ruler)], way: 'upright', to: (x, y) => hold((LINE - y) / CM), axes: [{ label: 'The ruler', min: 0, max: 10, step: 0.1, get: () => ruler, set: hold, say: cm }] });
  stage.numbers(() => `[e:ruler]: **${cm(ruler)}** | [a:water]: **${cm(front)}** | [e:${say(ruler, 1)}] ÷ [a:${say(front, 1)}] ${is(ruler / front)}`);
  stage.choice({ label: 'The pen', options: INKS.map(([name]) => name), get: () => ink, set: (v) => { ink = v; } });
  const put = (k, f, r) => () => { [ink, front, ruler] = [k, f, r]; stage.update(); };
  return {
    checks: {
      split: () => ink === 0 && front >= 8, far: () => front >= 9.5 && on('B') && !stage.held,
      half: () => Math.abs(front - 5) <= 0.5 && on('B') && !stage.held, stranger: () => ink === 2 && front >= 8 && on('?') && !stage.held,
    },
    solve: { split: put(0, 9, 4), far: put(0, 10, 6), half: put(0, 5, 3), stranger: put(2, 10, 4.5) },
  };
});
