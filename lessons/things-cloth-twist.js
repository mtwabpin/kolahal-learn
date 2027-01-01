// A yarn of short fibers that a finger twists and pulls. Strength follows the usual formula for a twisted yarn of short fibers: the slant of the fibers takes
// strength away, cos² of the angle, and the grip between them grows with the angle, 1 − k / sin. The number k and the scale in grams are chosen.
visual('things-cloth-twist', (stage) => {
  const W = 360, H = 290, LX = 34, Y = 62, REST = 250, K = 0.14, FULL = 1300, LEAST = 25, MOST = 800, TURNS = 12;
  let twist = 0, pull = 0, parted = false, dots = [];
  const angle = (t) => Math.atan(2 * Math.PI * 0.015 * t); // a yarn of 0.3 mm, turns for each cm
  const holds = (t) => { const a = angle(t); return Math.max(LEAST, t ? Math.cos(a) ** 2 * (1 - K / Math.sin(a)) * FULL : 0); };
  const hash = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const svg = stage.svg(W, H, 'Above: a yarn, much enlarged, held on the left and pulled on the right. Below: how much it held at each twist');
  const back = svg.group(), front = svg.group();
  const N = 11, LONG = 104, fibers = [];
  for (let i = 0; i < N; i++) for (let k = -1; k < 4; k++) fibers.push({ phase: i / N * TAU + hash(i) * 0.4, off: (hash(i + 30) + k) * (LONG + 5), low: back.add('path', { class: 'a', style: 'stroke-opacity:.45' }), high: front.add('path', { class: 'a bold' }) });
  svg.add('rect', { x: 12, y: Y - 34, width: 22, height: 68, rx: 6, class: 'f solid plain' });
  const jaw = svg.add('rect', { y: Y - 34, width: 20, height: 68, rx: 6, class: 'f solid plain' });
  const halo = svg.add('circle', { r: 15, class: 'c halo' }), grip = svg.add('circle', { r: 9, class: 'c grip' });
  const plot = stage.plot({ svg, x: [0, TURNS], y: [0, MOST], box: [40, 142, 340, 258], xStep: 2, yStep: 200 });
  svg.add('text', { x: 40, y: 130 }, 'held, in grams');
  svg.add('text', { x: 340, y: 287, class: 'end' }, 'turns in each cm');
  const bar = svg.add('path', { class: 'c heavy' }), marks = svg.group();
  const right = () => REST + pull * 0.075;
  function draw() {
    const R = right(), len = R - LX, rad = 25 - 11 * Math.min(1, twist / 6), turns = twist * 0.42, slip = parted && twist <= 2, mid = LX + len / 2, gap = parted ? 20 : 0;
    fibers.forEach((f, i) => {
      // A torn yarn has two ends: whole fibers stay with the side where most of them lies, or are torn at the gap.
      let x0 = LX + f.off, x1 = x0 + LONG, move = 0;
      if (parted) {
        const left = (x0 + x1) / 2 < mid;
        if (slip) move = left ? -6 : 10;
        else if (left) x1 = Math.min(x1, mid - gap / 2 + hash(i) * 10 - 5); else x0 = Math.max(x0, mid + gap / 2 + hash(i + 9) * 10 - 5);
      }
      x0 = Math.max(LX, x0); x1 = Math.min(R, x1);
      const parts = ['', ''];
      let was = -1;
      for (let x = x0; x <= x1 + 0.1; x += 3) {
        const p = f.phase + TAU * turns * (x - LX) / len * 2, side = Math.cos(p) > 0 ? 1 : 0;
        const wide = rad * (parted ? 1 + (slip ? -0.5 : 0.25) * Math.exp(-(((x - mid) / 26) ** 2)) : 1 - 0.18 * Math.min(1, pull / 600));
        const pt = `${round(limit(x + move, LX, R), 1)} ${round(Y + wide * Math.sin(p), 1)}`;
        if (was >= 0 && side !== was) parts[was] += `L${pt}`;
        parts[side] += `${side === was ? 'L' : 'M'}${pt}`;
        was = side;
      }
      svg.set(f.low, { d: parts[0] });
      svg.set(f.high, { d: parts[1] });
    });
    svg.set(jaw, { x: R });
    for (const e of [halo, grip]) svg.set(e, { cx: R + 10, cy: Y });
    svg.set(bar, { d: `M${plot.X(twist)} ${plot.Y(0)}V${plot.Y(Math.max(pull, 1))}` });
    marks.clear();
    for (const [t, g] of dots) marks.add('circle', { cx: plot.X(t), cy: plot.Y(g), r: 5, class: 'a dot' });
  }
  function setPull(v) {
    pull = limit(Math.round(v / 20) * 20, 0, MOST);
    if (parted && pull <= 20) parted = false; // the next piece of the same yarn
    if (!parted && pull > holds(twist)) { parted = true; dots = [...dots.filter(([t]) => t !== twist), [twist, holds(twist)]]; }
  }
  const setTwist = (v) => { if (v !== twist) { twist = v; parted = false; pull = 0; } };
  stage.drawn(draw);
  stage.numbers(() => `[c:Your pull: ${pull} g] | ${parted ? `**${twist <= 2 ? 'slid apart' : 'broke'} at about ${Math.round(holds(twist) / 10) * 10 || 20} g**` : 'it holds'}`);
  stage.handle({ at: () => [right() + 10, Y], way: 'sideways', to: (x) => setPull((x - 10 - REST) / 0.075), axes: [{ label: 'Pull at the yarn, in grams', min: 0, max: MOST, step: 20, get: () => pull, set: setPull, say: (v) => `${v} grams${parted ? ', apart' : ''}` }] });
  stage.slider({ label: 'Twist', color: 'a', min: 0, max: TURNS, step: 1, get: () => twist, set: setTwist, say: (v) => `${v} turns in each cm` });
  const go = (t, p) => () => { setTwist(t); setPull(0); setPull(p); stage.update(); };
  return {
    checks: { slide: () => !stage.held && parted && twist <= 1 && pull >= 100, hold: () => !stage.held && !parted && pull >= 600, much: () => !stage.held && parted && twist === TURNS },
    solve: { slide: go(0, 300), hold: go(5, 640), much: go(TURNS, 560) },
    film: { slide: async (f) => { await f.set(0, 300); await f.wait(0.4); }, hold: async (f) => { await f.set(0, 0); await f.set(1, 5); await f.set(0, 640); await f.wait(0.4); }, much: async (f) => { await f.set(1, TURNS); await f.set(0, 560); await f.wait(0.5); } },
  };
});
