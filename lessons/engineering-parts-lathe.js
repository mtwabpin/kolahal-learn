// A bar in a lathe, seen from the side, and its section at the tool. The blade takes away all that turns past it.
visual('engineering-parts-lathe', (stage) => {
  // Lengths in mm: the bar is 100 long and 60 thick, and the blade 4 wide. The chuck holds the first 14.
  const LONG = 100, FULL = 30, HELD = 14, HALF = 2, TURNS = 1000, K = 2.2, X0 = 30, Y = 148;
  const fresh = () => Array.from({ length: LONG + 1 }, () => FULL);
  let bar = fresh(), at = 100, tip = 36, fell = false;
  const X = (v) => X0 + v * K;
  function cut(x, r) {
    for (let i = Math.max(0, Math.ceil(x - HALF)); i <= Math.min(LONG, x + HALF); i++) bar[i] = Math.min(bar[i], r);
    const off = bar.findIndex((v, i) => i > HELD && v <= 0);
    if (off >= 0) { if (bar.slice(off).some((v) => v > 0)) fell = true; bar.fill(0, off); } // no metal at the axis: the rest falls off
  }
  /** Moves the blade, and cuts along the way. */
  function move(x, r) {
    x = limit(Math.round(x), HELD + 6, LONG + 4); r = limit(Math.round(r), 0, 36);
    const n = Math.max(Math.abs(x - at), Math.abs(r - tip), 1), from = [at, tip];
    for (let k = 1; k <= n; k++) cut(from[0] + (x - from[0]) * k / n, from[1] + (r - from[1]) * k / n);
    at = x; tip = r;
  }
  const size = () => bar[limit(at, 0, LONG)], speed = () => Math.PI * 2 * size() / 1000 * TURNS;

  const svg = stage.svg(360, 232, 'A bar in the chuck of a lathe with a tool above it, and the section of the bar at the tool');
  svg.add('path', { d: `M${X0 - 22} ${Y - 78}H${X0 + 10}V${Y - 66}H${X(HELD)}V${Y + 66}H${X0 + 10}V${Y + 78}H${X0 - 22}Z`, class: 'f solid plain', style: 'fill-opacity:.55' });
  const body = svg.add('path', { class: 'a bold', style: 'fill:var(--c);fill-opacity:.3' }), steps = svg.add('path', { class: 'a' });
  const goal = svg.add('path', { d: `M${X(70)} ${Y - 20 * K}H${X(100)}M${X(70)} ${Y + 20 * K}H${X(100)}`, class: 'd dashed bold' });
  svg.add('path', { d: `M${X(HELD)} ${Y}H${X(LONG) + 10}`, class: 'f', style: 'stroke-dasharray:10 4 2 4' });
  const tool = svg.add('path', { class: 'b', style: 'fill:var(--c)' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const CX = 318, CY = Y, rim = svg.add('circle', { cx: CX, cy: CY, r: FULL * 1.2, class: 'f dashed' }), disc = svg.add('circle', { cx: CX, cy: CY, class: 'a area bold' }), mark = svg.add('circle', { cx: CX, cy: CY, r: 2, class: 'f dot' });
  svg.add('text', { x: CX, y: CY - 62, class: 'middle' }, 'section');
  svg.add('text', { x: CX, y: CY - 47, class: 'middle' }, 'at the tool');
  const spin = svg.arrow('f');
  spin.to(CX + 9, CY + 54, CX - 12, CY + 54, 9);
  function draw() {
    const end = bar.findLastIndex((v) => v > 0), up = [], down = [];
    for (let i = 0; i <= end; i++) {
      // A step between two thicknesses is drawn upright.
      if (i && bar[i] !== bar[i - 1]) { const x = X(bar[i] < bar[i - 1] ? i - 1 : i); up.push([x, bar[i - 1]], [x, bar[i]]); }
      if (!i || i === end) up.push([X(i), bar[i]]);
    }
    for (const [x, r] of up) down.unshift([x, -r]);
    svg.set(body, { d: `M${[...up, ...down].map(([x, r]) => `${round(Math.max(x, X(HELD)), 1)} ${round(Y - r * K, 1)}`).join('L')}Z` });
    let d = '';
    for (let i = HELD + 1; i <= end; i++) if (Math.abs(bar[i] - bar[i - 1]) > 1) { const r = Math.min(bar[i], bar[i - 1]), x = X(bar[i] < bar[i - 1] ? i - 1 : i); d += `M${x} ${Y - r * K}V${Y + r * K}`; }
    svg.set(steps, { d });
    const x = X(at), y = Y - tip * K, w = HALF * K;
    svg.set(tool, { d: `M${x - w} ${y}H${x + w}V${y - 24}H${x + 11}V${y - 50}H${x - 11}V${y - 24}H${x - w}Z` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y - 38 });
    svg.set(disc, { r: size() * 1.2 });
    svg.show(disc, size() > 0);
    svg.show(goal, !fell);
  }
  stage.drawn(draw);
  stage.numbers(() => `At the tool: diameter ${2 * size()} mm | speed ${is(speed(), 0)} m/min`);
  stage.handle({
    at: () => [X(at), Y - tip * K - 38], to: (x, y) => move((x - X0) / K, (Y - y - 38) / K),
    axes: [{ label: 'The tool along the bar', min: HELD + 6, max: LONG + 4, step: 1, get: () => at, set: (v) => move(v, tip), say: (v) => `${v} mm` }, { label: 'The tip above the axis', min: 0, max: 36, step: 1, get: () => tip, set: (v) => move(at, v), say: (v) => `${v} mm` }],
  });
  const again = () => { bar = fresh(); at = 100; tip = 36; fell = false; };
  stage.buttons([['New bar', again]]);
  const shoulder = () => bar.slice(72, 99).every((r) => r >= 18 && r <= 22) && bar.slice(20, 66).some((r) => r >= 26);
  const groove = () => bar.some((r, i) => i > 22 && i < 96 && r > 0 && r <= 12 && Math.max(...bar.slice(18, i)) >= r + 8 && Math.max(...bar.slice(i)) >= r + 8);
  return {
    checks: { step: () => !stage.held && shoulder(), groove: () => !stage.held && groove(), off: () => !stage.held && fell },
    solve: {
      step: () => { again(); move(104, 20); move(70, 20); stage.update(); },
      groove: () => { again(); move(104, 36); move(50, 36); move(50, 10); stage.update(); },
      off: () => { again(); move(60, 36); move(60, 0); stage.update(); },
    },
    film: {
      step: async (f) => { await f.set(0, 104, 36); await f.set(0, 104, 20); await f.set(0, 70, 20); await f.wait(0.4); },
      groove: async (f) => { await f.set(0, 70, 36); await f.set(0, 46, 36); await f.set(0, 46, 10); await f.wait(0.4); },
      off: async (f) => { await f.set(0, 46, 36); await f.set(0, 60, 36); await f.set(0, 60, 0); await f.wait(0.6); },
    },
  };
});
