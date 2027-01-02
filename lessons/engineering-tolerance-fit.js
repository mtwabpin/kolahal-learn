// The sizes of holes and shafts as two heaps. The heap of shafts is pulled sideways, and 200 pairs show how many have play and how many jam.
visual('engineering-tolerance-fit', (stage) => {
  // Thousandths of a mm from 40 mm. The hole is H7, 0 to 25, and the shaft has the width of grade 6, 16: both from ISO 286.
  const HOLE = 25, SHAFT = 16, N = 200, NAMES = { '-17': 'g6', '-8': 'h6', 10: 'k6', 34: 'p6' };
  let middle = -40;
  let seed = 11;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  /** A random place in a tolerance, from -0.5 to 0.5: a bell whose three standard deviations are the limits. */
  const bell = () => { for (;;) { const v = Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(TAU * chance()) / 6; if (Math.abs(v) <= 0.5) return v; } };
  const pairs = Array.from({ length: N }, () => [HOLE / 2 + HOLE * bell(), SHAFT * bell()]);
  const plays = () => pairs.map(([h, s]) => h - s - middle), jammed = () => plays().filter((v) => v < 0).length;
  const least = () => -(middle + SHAFT / 2), most = () => HOLE - (middle - SHAFT / 2);

  const svg = stage.svg(360, 312, 'Two heaps of sizes, of holes above and of shafts below a line, and a heap of dots for the play of 200 pairs');
  const X = (v) => 180 + v * 2.5, Y = 84;
  const heap = (from, width, up) => { const out = []; for (let k = 0; k <= 30; k++) { const t = k / 30 - 0.5; out.push(`${round(X(from + width * k / 30), 1)} ${round(Y - up * 54 * Math.exp(-18 * t * t), 1)}`); } return `M${X(from)} ${Y}L${out.join('L')}L${X(from + width)} ${Y}Z`; };
  svg.add('path', { d: heap(0, HOLE, 1), class: 'a area bold' });
  const shaft = svg.add('path', { class: 'b area bold' });
  svg.add('path', { d: `M16 ${Y}H344`, class: 'axis' });
  svg.add('path', { d: `M${X(0)} 20V${Y + 66}`, class: 'f dashed' });
  svg.add('text', { x: X(0) - 6, y: 24, class: 'end' }, '40 mm');
  svg.add('text', { x: X(HOLE) + 2, y: 40, class: 'a strong' }, 'holes');
  const name = svg.add('text', { class: 'b strong middle', y: Y + 72 });
  const halo = svg.add('circle', { r: 14, class: 'e halo', cy: Y + 27 }), grip = svg.add('circle', { r: 8, class: 'e grip', cy: Y + 27 });
  const P = (v) => 180 + v * 2, BASE = 272;
  svg.add('path', { d: `M16 ${BASE}H344`, class: 'axis' }); svg.add('path', { d: `M${P(0)} 182V${BASE + 6}`, class: 'f dashed' });
  svg.add('text', { x: P(0), y: BASE + 20, class: 'middle' }, 'play 0');
  const words = [svg.add('text', { x: 18, y: 182, class: 'c strong' }, 'jams'), svg.add('text', { x: 342, y: 182, class: 'd strong end' }, 'has play')];
  for (const v of [-50, 50]) svg.add('text', { x: P(v), y: BASE + 20, class: 'middle' }, `${say(v)} µm`);
  const dots = [svg.add('path', { class: 'c', style: 'stroke-width:4.4' }), svg.add('path', { class: 'd', style: 'stroke-width:4.4' })];
  function draw() {
    svg.set(shaft, { d: heap(middle - SHAFT / 2, SHAFT, -1) });
    svg.set(name, { x: limit(X(middle), 50, 310) }, NAMES[middle] ? `shafts ${NAMES[middle]}` : 'shafts');
    for (const e of [halo, grip]) svg.set(e, { cx: X(middle) });
    const d = ['', ''], high = {};
    for (const v of plays()) {
      const side = v < 0 ? 0 : 1, bin = Math.floor(v / 2.5), n = high[bin] = (high[bin] ?? 0) + 1;
      if (P(bin * 2.5) > 16 && P(bin * 2.5) < 344) d[side] += `M${round(P(bin * 2.5 + 1.25), 1)} ${round(BASE - n * 1.9, 1)}h.01`;
    }
    dots.forEach((e, i) => svg.set(e, { d: d[i] || 'M-20 -20' }));
  }
  stage.drawn(draw);
  stage.numbers(() => `${jammed()} of ${N} pairs jam | play from ${say(least())} to ${say(most())} µm`);
  const to = (v) => { middle = limit(Math.round(v), -50, 50); };
  stage.handle({ at: () => [X(middle), Y + 27], way: 'sideways', to: (x) => to((x - 180) / 2.5), axes: [{ label: 'Middle of the shafts', min: -50, max: 50, step: 1, get: () => middle, set: to, say: (v) => `${v} µm from 40 mm` }] });
  const go = (v) => () => { middle = v; stage.update(); }, half = () => jammed() >= 0.25 * N && jammed() <= 0.75 * N;
  return {
    checks: { play: () => !stage.held && least() > 0 && most() <= 50, tight: () => !stage.held && most() < 0 && least() >= -45, between: () => !stage.held && half() },
    solve: { play: go(-15), tight: go(35), between: go(12) },
  };
});
