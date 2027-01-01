// The Hall effect: a current flows through a strip in a magnetic field. The carriers are pushed to one edge until the charge there
// holds the next ones back. The sign of the voltage across tells what carries the current, and its size how many there are.
visual('engineering-physics-hall-strip', (stage) => {
  const W = 360, H = 262, LEFT = 20, RIGHT = 276, TOP = 74, BOTTOM = 206, MID = 140, CURRENT = 0.01, THICK = 5e-4, CHARGE = 1.602e-19;
  const SAMPLES = [
    { name: 'n-silicon', sign: -1, many: 1e22, lanes: 5, each: 3, speed: 46 },
    { name: 'p-silicon', sign: 1, many: 1e22, lanes: 5, each: 3, speed: 46 },
    { name: 'Copper', sign: -1, many: 8.5e28, lanes: 7, each: 9, speed: 5 },
  ];
  let kind = 0, field = 0, piled = 0, bend = 0, along = 0, awake = 0, last = ''; // field in T, into the picture when over 0
  const it = () => SAMPLES[kind], weak = () => kind === 2;
  /** The voltage of the upper edge against the lower one: I · B / (n · q · t). */
  const volts = (b = field) => it().sign * CURRENT * b / (it().many * CHARGE * THICK);
  const words = (v) => { const s = Math.abs(v); return s < 1e-15 ? '0 mV' : `${v < 0 ? '−' : '+'}${s > 1e-4 ? `${say(s * 1e3, 1)} mV` : `${say(s * 1e9, 1)} nV`}`; };

  const svg = stage.svg(W, H, 'A strip with a current through it in a magnetic field, and a voltmeter between its upper and lower edge');
  const marks = svg.group(), strip = svg.add('rect', { x: LEFT, y: TOP, width: RIGHT - LEFT, height: BOTTOM - TOP, rx: 6, class: 'f area' });
  svg.set(strip, { style: 'fill-opacity:.12' });
  const flow = svg.arrow('b heavy');
  flow.to(LEFT, 26, LEFT + 92, 26, 13);
  svg.add('text', { x: LEFT + 102, y: 31, class: 'b strong' }, 'current 10 mA');
  // The voltmeter and its wires.
  svg.add('path', { d: `M${RIGHT - 24} ${TOP}V54H318V112M318 168V226H${RIGHT - 24}V${BOTTOM}`, class: 'bold' });
  svg.add('circle', { cx: 318, cy: 140, r: 30, class: 'bold' });
  const shown = [svg.add('text', { x: 318, y: 140, class: 'middle strong' }), svg.add('text', { x: 318, y: 156, class: 'middle' })];
  const carriers = svg.group(), edges = svg.group(), push = svg.arrow('d heavy'), back = svg.arrow('e heavy');
  // All carriers are two shapes, which is much less work for a phone than one shape for each.
  const discs = carriers.add('path', {}), signs = carriers.add('path', { style: 'stroke:var(--card);stroke-width:1.8' });
  const ball = (into, sign) => {
    const g = into.group();
    g.add('circle', { r: 7, class: `${sign > 0 ? 'c' : 'a'} dot`, style: 'stroke-width:1' });
    g.add('path', { d: sign > 0 ? 'M-3.5 0h7M0 -3.5v7' : 'M-3.5 0h7', style: 'stroke:var(--card);stroke-width:1.8' });
    return g.root;
  };
  function carry() {
    const { lanes, each, sign } = it(), long = RIGHT - LEFT - 20, first = (lanes - 1) / 2;
    let [circles, lines] = ['', ''];
    // Holes go with the current, electrons against it.
    for (let i = 0; i < lanes * each; i++) {
      const lane = i % lanes, at = (Math.floor(i / lanes) + lane * 0.382) / each * long + along * sign, x = LEFT + 10 + ((at % long) + long) % long;
      const y = limit(MID + (lane - first) * (weak() ? 13 : 18) - bend, TOP + 22, BOTTOM - 22);
      const place = `${round(x, 1)} ${round(y, 1)}`;
      circles += `M${place}m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0`;
      lines += `M${place}m-3.5 0h7${sign > 0 ? 'm-3.5 -3.5v7' : ''}`;
      if (i !== (lanes - 1) / 2 + lanes) continue;
      // The two forces on one of them: that of the field, and that of the charge at the edges.
      push.to(x, y - Math.sign(field) * 9, x, y - Math.sign(field) * 9 - (weak() ? 0 : field * 34), 10);
      back.to(x, y + Math.sign(piled) * 9, x, y + Math.sign(piled) * 9 + (weak() ? 0 : piled * 34), 10);
    }
    svg.set(discs, { d: circles, class: `${sign > 0 ? 'c' : 'a'} dot`, style: 'stroke-width:1' });
    svg.set(signs, { d: lines });
  }
  let charged = '';
  function draw() {
    const { sign } = it(), count = weak() ? 0 : Math.round(Math.abs(piled) * 11), key = `${kind} ${count} ${Math.sign(piled)}`;
    if (key !== charged) {
      charged = key;
      edges.clear();
      for (let i = 0; i < count; i++) for (const up of [1, -1]) {
        const x = LEFT + 18 + (i * 4 % 11) * 21.5;
        ball(edges, sign * up * Math.sign(piled)).setAttribute('transform', `translate(${x} ${up > 0 ? TOP + 8 : BOTTOM - 8})`);
      }
    }
    carry();
  }
  const motion = stage.motion((s) => {
    awake += s;
    // It slows down and rests a while after the last change.
    along += it().speed * s * limit((14 - awake) / 2, 0, 1);
    piled += (field - piled) * Math.min(1, 1.8 * s);
    bend += ((field - piled) * (weak() ? 0 : 110) - bend * 2.5) * s;
    if (awake > 14) motion.rest();
    draw();
    if (Math.abs(field - piled) > 0.004) stage.update(); else if (piled !== field) { piled = field; stage.update(); }
  });
  stage.drawn(() => {
    const key = `${kind} ${field}`;
    if (key !== last) {
      last = key;
      awake = 0;
      if (stage.calm) piled = field; else motion.go();
      marks.clear();
      // Crosses for a field that goes into the picture, points for one that comes out of it.
      if (field) for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) {
        const x = LEFT + 20 + i * 36, y = TOP + 19 + k * 31, r = 2 + Math.abs(field) * 3;
        if (field > 0) marks.add('path', { d: `M${x - r} ${y - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`, class: 'd', style: 'stroke-opacity:.6' });
        else marks.add('circle', { cx: x, cy: y, r: r * 0.7, class: 'd solid plain', style: 'fill-opacity:.6' });
      }
    }
    const [number, unit] = words(volts(piled)).split(' ');
    svg.set(shown[0], {}, number);
    svg.set(shown[1], {}, unit);
    draw();
  });
  stage.numbers(() => `${it().sign > 0 ? '[c:Holes]' : '[a:Electrons]'}: ${weak() ? '$8.5 \\cdot 10^{28}$' : '$10^{22}$'} per m³ | Upper edge ${words(volts(piled))}`);
  stage.choice({ label: 'The strip', options: SAMPLES.map((s) => s.name), get: () => kind, set: (k) => { if (k !== kind) [kind, piled, bend] = [k, 0, 0]; } });
  stage.slider({ label: 'Magnetic field', letter: 'B', color: 'd', min: -1, max: 1, step: 0.1, get: () => field, set: (v) => { field = snap(v, 0.1); }, say: (v) => `${say(Math.abs(v), 1)} T${Math.abs(v) < 0.05 ? '' : v > 0 ? ' into the picture' : ' out of it'}` });
  const full = (k) => () => kind === k && field > 0.95 && piled > 0.95;
  const go = (k) => () => { [kind, field, piled, bend] = [k, 1, 1, 0]; stage.update(); };
  return { checks: { electrons: full(0), holes: full(1), copper: full(2) }, solve: { electrons: go(0), holes: go(1), copper: go(2) } };
});
