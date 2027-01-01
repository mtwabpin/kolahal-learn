// A hump runs along a rope to its end and comes back. The rope is the sum of two waves: the hump, which goes on behind the end, and its mirror image, which comes out of there.
visual('physics-stand-end', (stage) => {
  const END = 214, LEFT = 12, RIGHT = 352, HIGH = 34, HALF = 40, CM = 2; // the end of the rope, and a hump of 2 cm, HIGH units tall and 2 · HALF wide
  let at = 70, loose = false;
  const hump = (u) => (Math.abs(u) < HALF ? Math.cos(Math.PI * u / (2 * HALF)) ** 2 : 0), turn = () => (loose ? 1 : -1), mirror = () => 2 * END - at;
  const A = (x) => hump(x - at), B = (x) => turn() * hump(x - mirror()), rope = (x) => A(x) + B(x);

  const ROW = 76, FOOT = 212, svg = stage.svg(360, 258, 'Above, two humps that run against each other through the end of a rope. Below, the rope itself, which ends there');
  svg.add('rect', { x: END, y: 24, width: RIGHT - END, height: 226, rx: 8, class: 'f area plain', style: 'fill-opacity:.12' });
  svg.add('text', { x: LEFT, y: 14 }, 'the two waves');
  svg.add('text', { x: RIGHT - 4, y: 14, class: 'end' }, 'behind the end');
  svg.add('text', { x: LEFT, y: 146 }, 'the rope');
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: ROW, y2: ROW, class: 'axis', style: 'stroke-width:1' });
  svg.add('line', { x1: LEFT, x2: END, y1: FOOT, y2: FOOT, class: 'axis', style: 'stroke-width:1' });
  svg.add('line', { x1: END, x2: END, y1: 24, y2: 130, class: 'f dashed' });
  const pole = svg.add('line', { x1: END, x2: END, y1: 134, y2: 250, class: 'f heavy' });
  const waves = ['a', 'b'].map((c) => [svg.add('path', { class: `${c} bold` }), svg.add('path', { class: `${c} dashed bold` })]), ways = ['a bold', 'b bold'].map((c) => svg.arrow(c));
  const line = svg.add('path', { class: 'e heavy' }), ring = svg.add('circle', { cx: END, r: 7, class: 'e bold', style: 'fill:var(--card)' }), nail = svg.add('circle', { cx: END, cy: FOOT, r: 6, class: 'f solid' });
  const grip = [svg.add('circle', { cy: ROW - HIGH, r: 14, class: 'a halo' }), svg.add('circle', { cy: ROW - HIGH, r: 8, class: 'a grip' })];

  const path = (f, mid, from, to) => { let d = ''; for (let x = from, k = 0; x <= to; x += 4, k++) d += `${k ? 'L' : 'M'}${x} ${round(mid - HIGH * f(x), 1)}`; return `${d}L${to} ${round(mid - HIGH * f(to), 1)}`; };
  stage.drawn(() => {
    [A, B].forEach((f, i) => { svg.set(waves[i][0], { d: path(f, ROW, LEFT, END) }); svg.set(waves[i][1], { d: path(f, ROW, END, RIGHT) }); });
    const m = mirror();
    ways[0].to(at + 20, ROW - HIGH, at + 42, ROW - HIGH, 8);
    ways[1].to(m - 20, ROW - turn() * HIGH, m - 42, ROW - turn() * HIGH, 8);
    svg.set(line, { d: path(rope, FOOT, LEFT, END) });
    svg.set(ring, { cy: FOOT - HIGH * rope(END) });
    svg.show(ring, loose);
    svg.show(nail, !loose);
    svg.set(pole, { class: loose ? 'f bold' : 'f heavy' });
    for (const g of grip) svg.set(g, { cx: at });
  });
  stage.numbers(() => `The [a:hump] is ${CM} cm high | The end of the [e:rope] is ${loose ? `${say(CM * rope(END), 1)} cm up` : 'held at 0'}`);
  const put = (x) => { x = limit(x, 60, 316); at = Math.abs(x - END) <= 6 ? END : Math.round(x); };
  stage.handle({ at: () => [at, ROW - HIGH], way: 'sideways', to: put, axes: [{ label: 'Where the hump is', min: 60, max: 316, step: 2, get: () => at, set: (v) => { at = limit(v, 60, 316); }, say: (v) => (v < END ? `${END - v} before the end` : `${v - END} behind the end`) }] });
  stage.choice({ label: 'The end of the rope', options: ['End tied', 'End slides on a pole'], get: () => Number(loose), set: (i) => { loose = i === 1; } });
  const go = (x, l) => () => { [at, loose] = [x, l]; stage.update(); }, back = () => !stage.held && at >= 276;
  return { checks: { back: () => !loose && back(), twice: () => !stage.held && loose && at === END, up: () => loose && back() }, solve: { back: go(300, false), twice: go(END, true), up: go(300, true) } };
});
