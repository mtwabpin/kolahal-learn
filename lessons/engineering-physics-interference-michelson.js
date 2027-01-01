// The Michelson interferometer: a laser, a splitter, two mirrors. One mirror is moved by parts of a wave, and the brightness on the screen is written down as it goes.
visual('engineering-physics-interference-michelson', (stage) => {
  const LASERS = [['Red, 633 nm', 632.8, 'c'], ['Green, ? nm', 532, 'd']], MOST = 1300;
  let kind = 0, moved = 0, seen = 0;
  const wave = () => LASERS[kind][1];
  /** How bright the screen is, 0 to 1. The light goes to the mirror and back, so the way changes by twice what the mirror moves. */
  const light = (d = moved) => Math.cos(TAU * d / wave()) ** 2;

  const W = 360, H = 318, X = 118, Y = 92, TOP = 16, HOME = 214, NM = 0.09, FOOT = 190, svg = stage.svg(W, H, 'A laser beam is split, goes to two mirrors and comes together on a screen. Below, the brightness of the screen against how far the mirror was moved');
  const beams = svg.add('path', { class: 'heavy', style: 'stroke-opacity:.55' }), out = svg.add('path', { class: 'heavy' });
  svg.add('rect', { x: 4, y: Y - 12, width: 50, height: 24, rx: 4, class: 'f dot' });
  svg.add('text', { x: 29, y: Y + 5, class: 'on middle' }, 'laser');
  svg.add('path', { d: `M${X - 17} ${Y + 17}L${X + 17} ${Y - 17}`, class: 'a heavy' });
  svg.add('text', { x: X - 20, y: Y + 34, class: 'a end' }, 'splitter');
  svg.add('path', { d: `M${X - 26} ${TOP}H${X + 26}`, class: 'f', style: 'stroke-width:7' });
  svg.add('text', { x: X + 36, y: TOP + 5 }, 'fixed mirror');
  const start = svg.add('path', { d: `M${HOME} ${Y - 26}V${Y + 26}`, class: 'f dashed' });
  const mirror = svg.add('path', { class: 'e', style: 'stroke-width:7' });
  const grip = [svg.add('circle', { cy: Y, r: 8, class: 'e grip' }), svg.add('circle', { cy: Y, r: 14, class: 'e halo' })];
  // The screen, and beside it the two waves that arrive there.
  svg.add('circle', { cx: X, cy: FOOT, r: 22, style: 'fill:#000;stroke:var(--muted)' });
  const spot = svg.add('circle', { cx: X, cy: FOOT, r: 20 });
  svg.add('text', { x: X - 32, y: FOOT + 5, class: 'end' }, 'screen');
  const rows = [158, 190], A = 11, WIDE = 42, FROM = 172, waves = ['f bold', 'e bold'].map((c) => svg.add('path', { class: c }));
  svg.add('text', { x: FROM, y: 138 }, 'the two waves that arrive');
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 1], box: [14, 230, 350, 290], xStep: 200, yStep: 1, xSay: (v) => (v === 1200 ? '1200 nm' : v), ySay: () => '' });
  const trace = plot.curve(() => 0, 'bold'), dot = plot.inside.add('circle', { r: 5 });

  const at = () => HOME + moved * NM;
  /** A wave along x, in a few smooth pieces. shift is in waves. */
  function sine(y, shift) {
    const f = (x) => y - A * Math.cos(TAU * ((x - FROM) / WIDE - shift)), g = (x) => A * TAU / WIDE * Math.sin(TAU * ((x - FROM) / WIDE - shift)), h = WIDE / 8;
    let d = `M${FROM} ${round(f(FROM), 1)}`;
    for (let x = FROM; x < 346; x += h) d += `C${round(x + h / 3, 1)} ${round(f(x) + g(x) * h / 3, 1)} ${round(x + 2 * h / 3, 1)} ${round(f(x + h) - g(x + h) * h / 3, 1)} ${round(x + h, 1)} ${round(f(x + h), 1)}`;
    return d;
  }
  function draw() {
    const c = LASERS[kind][2], x = at();
    svg.set(beams, { d: `M54 ${Y}H${x}M${X} ${TOP + 4}V${Y}`, class: `${c} heavy` });
    svg.set(out, { d: `M${X} ${Y}V${FOOT - 22}`, class: `${c} heavy`, style: `stroke-opacity:${round(0.12 + 0.88 * light(), 2)}` });
    svg.set(spot, { class: `${c} solid plain`, style: `fill-opacity:${round(light(), 3)}` });
    svg.show(start, moved > 20);
    svg.set(mirror, { d: `M${x + 4} ${Y - 26}V${Y + 26}` });
    for (const e of grip) svg.set(e, { cx: x + 4 });
    svg.set(waves[0], { d: sine(rows[0], 0) });
    svg.set(waves[1], { d: sine(rows[1], 2 * moved / wave()) });
    trace.redo((d) => light(d), 0, Math.max(seen, 1));
    svg.set(trace.e, { class: `${c} bold` });
    svg.set(dot, { cx: plot.X(moved), cy: plot.Y(light()), class: `${c} dot` });
  }
  stage.drawn(draw);
  const word = () => { const i = light(); return i > 0.93 ? 'bright' : i < 0.07 ? 'dark' : 'in between'; };
  stage.numbers(() => `[e:Mirror] moved by ≈ ${say(moved, 0)} nm | Screen: **${word()}**`);
  const move = (nm) => { moved = limit(nm, 0, MOST); seen = Math.max(seen, moved); };
  /** The brightest and the darkest places are a little sticky, for a finger isn't as fine as a screw. */
  const pull = (nm) => { const q = wave() / 4, k = Math.round(nm / q) * q; move(Math.abs(nm - k) < 24 ? k : nm); };
  stage.handle({
    at: () => [at() + 4, Y], way: 'sideways', to: (x) => pull((x - 4 - HOME) / NM),
    axes: [{ label: 'How far the mirror was moved', min: 0, max: MOST, step: 1, get: () => moved, set: move, say: (n) => `${say(n, 0)} nm` }],
  });
  stage.choice({ label: 'The laser', options: LASERS.map(([n]) => n), get: () => kind, set: (i) => { if (i !== kind) [moved, seen] = [0, 0]; kind = i; } });
  const near = (k, quarters) => () => !stage.held && kind === k && Math.abs(moved - quarters * wave() / 4) < 15;
  const solve = (k, quarters) => () => { if (k !== kind) seen = 0; kind = k; moved = 0; move(quarters * wave() / 4); stage.update(); };
  return { checks: { dark: near(0, 1), bright: near(0, 2), green: near(1, 8) }, solve: { dark: solve(0, 1), bright: solve(0, 2), green: solve(1, 8) } };
});
