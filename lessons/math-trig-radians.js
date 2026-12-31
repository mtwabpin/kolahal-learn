// Radians: a wheel rolls, and lays the part of its rim that touched the ground down in pieces as long as its radius.
visual('math-trig-radians', (stage) => {
  const W = 360, H = 178, START = 44, GROUND = 104, M = 42, LONG = TAU; // M units for a meter, and a road of 2π meters
  const RADII = [1, 0.5];
  let size = 0, turned = 2.4; // the angle in radians
  const r = () => RADII[size], path = () => turned * r();
  /** Rolled to the angle [a]. It catches at whole radians and at half turns, [near] away from them, where a finger would be a little off. */
  function roll(a, near = 0.05 / r()) {
    const most = LONG / r(), half = Math.round(a / Math.PI) * Math.PI, whole = Math.round(a);
    turned = limit(Math.abs(a - half) < near ? half : Math.abs(a - whole) < near ? whole : round(a), 0, most);
  }

  const svg = stage.svg(W, H, 'A wheel on a road, marked in lengths of its radius');
  svg.add('line', { x1: 8, x2: 352, y1: GROUND, y2: GROUND, class: 'axis' });
  const marks = svg.group(), laid = svg.group(), wheel = svg.group(), rim = svg.group();
  const wedge = wheel.add('path', { class: 'e area plain' }), circle = wheel.add('circle', { class: 'f' });
  const down = wheel.add('line', { class: 'e bold' }), spoke = wheel.add('line', { class: 'e bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('text', { x: 352, y: GROUND + 38, class: 'end' }, 'radii');
  let marked = -1;

  /** The marks on the road: whole radii, and under them the half turns. */
  function road() {
    if (marked === size) return;
    marked = size;
    marks.clear();
    const step = M * r(), most = LONG / r();
    for (let k = 0; k <= most; k++) {
      marks.add('line', { x1: START + k * step, x2: START + k * step, y1: GROUND, y2: GROUND + 8, class: 'axis' });
      marks.add('text', { x: START + k * step, y: GROUND + 22, class: 'middle' }, k);
    }
    for (let k = 1; k * Math.PI <= most + 0.01; k++) {
      const x = START + k * Math.PI * step;
      marks.add('line', { x1: x, x2: x, y1: GROUND, y2: GROUND + 9, class: 'd bold' });
      marks.add('line', { x1: x, x2: x, y1: GROUND + 29, y2: GROUND + 44, class: 'd bold' });
      marks.add('text', { x, y: GROUND + 60, class: 'd strong middle' }, k === 1 ? 'π' : `${k}π`);
    }
  }
  function draw() {
    road();
    const R = M * r(), x = START + path() * M, y = GROUND - R;
    // A place on the rim, [a] radians clockwise from the lowest point: the way the touched part goes up behind.
    const at = (a, k = R) => `${(x - k * Math.sin(a)).toFixed(2)} ${(y + k * Math.cos(a)).toFixed(2)}`;
    const part = (from, to, k = R) => `A${k} ${k} 0 ${to - from > Math.PI ? 1 : 0} 1 ${at(to, k)}`;
    svg.set(circle, { cx: x, cy: y, r: R });
    const shown = turned > TAU ? turned % TAU : turned;
    svg.set(wedge, { d: turned > TAU - 0.001 ? `M${at(0)}${part(0, 3)}${part(3, 6)}Z` : `M${x} ${y}L${at(0)}${part(0, shown)}Z` });
    const end = at(turned).split(' ');
    svg.set(down, { x1: x, y1: y, x2: x, y2: GROUND });
    svg.set(spoke, { x1: x, y1: y, x2: +end[0], y2: +end[1] });
    laid.clear();
    rim.clear();
    for (let k = 0; k < turned - 1e-6; k++) {
      const to = Math.min(k + 1, turned), className = `${k % 2 ? 'b' : 'a'} heavy`, style = 'stroke-width:6;stroke-linecap:butt';
      laid.add('line', { x1: START + k * R, x2: START + to * R, y1: GROUND, y2: GROUND, class: className, style });
      // The piece that touched the road first is the furthest up the rim. Only the last turn has room there.
      const high = Math.min(turned - k, TAU), low = turned - to;
      if (low < TAU) rim.add('path', { d: `M${at(low)}${part(low, high)}`, class: className, style: 'stroke-linecap:butt' });
    }
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const halves = turned / Math.PI, exactly = turned > 0 && Math.abs(halves - Math.round(halves)) < 1e-9, n = Math.round(halves);
    const angle = exactly ? `= ${n === 1 ? '' : n}π rad = ${n * 180}°` : `= ${say(turned)} rad ${is(turned * 180 / Math.PI, 0)}°`;
    return `**[e:θ ${angle}]** | r = ${say(r())} m | s ${is(path())} m`;
  });
  stage.choice({ label: 'The wheel', options: RADII.map((v) => `Radius ${v} m`), get: () => size, set: (i) => { size = i; roll(turned); } });
  stage.handle({
    at: () => [START + path() * M, GROUND - M * r()], to: (x) => roll((x - START) / M / r()), way: 'sideways',
    axes: [{ label: 'How far the wheel has turned, in radians', min: 0, max: 12.6, step: 0.1, get: () => turned, set: (v) => roll(v, 0.045) }],
  });
  const set = (i, a) => () => { size = i; roll(a); stage.update(); };
  return {
    checks: {
      one: () => Math.abs(turned - 1) < 0.03,
      half: () => size === 0 && Math.abs(turned - Math.PI) < 0.03,
      small: () => size === 1 && Math.abs(turned - TAU) < 0.06,
    },
    solve: { one: set(0, 1), half: set(0, Math.PI), small: set(1, TAU) },
  };
});
