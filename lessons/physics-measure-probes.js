// A meter with two tips on a small circuit: as a voltmeter it lets nothing through, as an ammeter it is almost a wire. What it shows is worked out with the meter in the circuit.
visual('physics-measure-probes', (stage) => {
  const VOLTS = 6, LAMP = 10, OTHER = 20, MOST = 2, NEAR = 24; // volts and ohms. More than 2 A burn the fuse of the meter
  // The places a tip can touch: [x, y, which part of the circuit it is]. 0 is the battery's plus, 3 its minus.
  const PADS = [[116, 44, 0], [204, 44, 1], [284, 44, 1], [284, 164, 2], [76, 164, 3]], HOME = [[36, 246], [324, 246]];
  const raw = HOME.map((p) => [...p]), at = HOME.map((p) => [...p]), on = [null, null];
  let amps = false, plug = true, burnt = false;
  /** The voltages of the four parts of the circuit, and the current through the meter from the red tip to the blue one. */
  function work() {
    const [i, j] = on.map((p) => (p === null ? null : PADS[p][2])), both = i !== null && j !== null && i !== j, meter = both && amps && !burnt ? 1e5 : 0;
    const links = [[0, 1, plug ? 1e9 : 0], [1, 2, 1 / LAMP], [2, 3, 1 / OTHER], [i, j, meter]], v = [VOLTS, 0, 0, 0];
    // Parts 1 and 2 settle where as much flows in as out.
    const a = [[1e-9, 0], [0, 1e-9]], b = [0, 0];
    for (const [p, q, g] of links) if (g) for (const [m, n] of [[p, q], [q, p]]) {
      if (m !== 1 && m !== 2) continue;
      a[m - 1][m - 1] += g;
      if (n === 1 || n === 2) a[m - 1][n - 1] -= g; else b[m - 1] += g * v[n];
    }
    const d = a[0][0] * a[1][1] - a[0][1] * a[1][0];
    [v[1], v[2]] = [(b[0] * a[1][1] - a[0][1] * b[1]) / d, (a[0][0] * b[1] - a[1][0] * b[0]) / d];
    // A voltmeter in the open loop is the only way from one side to the other: it takes all of the voltage.
    return { v, lamp: (v[1] - v[2]) / LAMP, through: both ? (v[i] - v[j]) * meter : 0, over: both ? v[i] - v[j] : null };
  }
  const svg = stage.svg(360, 306, 'A circuit of a battery, a plug, a lamp and a resistor, and a meter with two tips');
  const wire = (d) => svg.add('path', { d, class: 'f heavy' });
  wire('M76 92V44H116M204 44H284V76M284 132V164H220M140 164H76V112');
  // The battery.
  svg.add('path', { d: 'M56 92H96', class: 'f heavy' });
  svg.add('path', { d: 'M66 110H86', class: 'f', style: 'stroke-width:7' });
  svg.add('text', { x: 46, y: 97, class: 'strong end' }, '+');
  svg.add('text', { x: 46, y: 120, class: 'strong end' }, `${VOLTS} V`);
  const bridge = svg.add('path', { class: 'f heavy' });
  svg.add('text', { x: 160, y: 32, class: 'middle' }, 'plug');
  svg.add('rect', { x: 140, y: 153, width: 80, height: 22, rx: 4, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 180, y: 144, class: 'middle' }, `${OTHER} Ω`);
  const shine = svg.add('circle', { cx: 284, cy: 104, r: 42, class: 'b solid plain' });
  svg.add('circle', { cx: 284, cy: 104, r: 28, class: 'b bold', style: 'fill:var(--card)' });
  const glow = svg.add('circle', { cx: 284, cy: 104, r: 27, class: 'b solid plain' });
  svg.add('path', { d: 'M264 84L304 124M304 84L264 124', class: 'b bold' });
  svg.add('text', { x: 332, y: 146, class: 'middle' }, `${LAMP} Ω`);
  for (const [x, y] of PADS) svg.add('circle', { cx: x, cy: y, r: 5, class: 'f dot' });
  // The meter and its two leads.
  svg.add('rect', { x: 112, y: 210, width: 136, height: 84, rx: 14, class: 'e bold', style: 'fill:var(--tile)' });
  const big = svg.add('text', { x: 180, y: 250, class: 'middle strong', style: 'font-size:24px' }), small = svg.add('text', { x: 180, y: 276, class: 'middle' });
  const tips = ['c', 'a'].map((c) => ({ lead: svg.add('path', { class: `${c} bold` }), halo: svg.add('circle', { r: 14, class: `${c} halo` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  const look = () => {
    if (burnt) return ['- -', 'the fuse is blown'];
    const { through, over } = work();
    if (over === null) return ['0', amps ? 'amperes' : 'volts'];
    return [amps ? `${say(through, 2)} A` : `${say(over, 2)} V`, amps ? 'ammeter' : 'voltmeter'];
  };
  stage.drawn(() => {
    if (!burnt && Math.abs(work().through) > MOST) burnt = true;
    const power = work().lamp ** 2 * LAMP / 0.4;
    svg.set(bridge, { d: plug ? 'M116 44H204' : 'M138 14H182' });
    svg.set(glow, { style: `fill-opacity:${round(Math.min(0.8, 0.65 * power), 2)}` });
    svg.set(shine, { style: `fill-opacity:${round(Math.min(0.3, 0.2 * power), 2)}` });
    tips.forEach((t, k) => {
      const [x, y] = at[k], jack = k ? 222 : 138;
      svg.set(t.lead, { d: `M${jack} 210C${jack} 184 ${round(x, 1)} ${round(y + 44, 1)} ${round(x, 1)} ${round(y, 1)}` });
      for (const e of [t.halo, t.grip]) svg.set(e, { cx: x, cy: y });
    });
    const [a, b] = look();
    svg.set(big, {}, a);
    svg.set(small, {}, b);
  });
  stage.numbers(() => { const i = work().lamp; return `Lamp: ${Math.abs(i) < 1e-3 ? '**dark**' : `**lit**, ${say(i)} A`} | ${burnt ? 'Too much current for the meter' : `Tips: ${on.filter((p) => p !== null).length} of 2 on the circuit`}`; });
  const put = (k, x, y) => {
    raw[k] = [limit(x, 16, 344), limit(y, 18, 290)];
    const free = PADS.findIndex(([px, py], i) => i !== on[1 - k] && Math.hypot(px - raw[k][0], py - raw[k][1]) < NEAR);
    const to = free >= 0 ? PADS[free].slice(0, 2) : raw[k], other = at[1 - k];
    // The two tips never lie on each other, so that a finger can always take either of them.
    if (Math.hypot(to[0] - other[0], to[1] - other[1]) < 56) return;
    [at[k], on[k]] = [[...to], free >= 0 ? free : null];
  };
  ['red', 'blue'].forEach((name, k) => stage.handle({
    at: () => at[k], to: (x, y) => put(k, x, y),
    axes: [{ label: `The ${name} tip, sideways`, min: 16, max: 344, step: 4, get: () => raw[k][0], set: (v) => put(k, v, raw[k][1]) }, { label: `The ${name} tip, up and down`, min: 18, max: 290, step: 4, get: () => raw[k][1], set: (v) => put(k, raw[k][0], v) }],
  }));
  stage.choice({ label: 'What the meter measures', options: ['Volts', 'Amperes'], get: () => Number(amps), set: (i) => { amps = i === 1; } });
  stage.choice({ label: 'The plug', options: ['Plug in', 'Plug out'], get: () => Number(!plug), set: (i) => { plug = i === 0; } });
  const fuse = stage.buttons([['Put in a new fuse', () => { burnt = false; amps = false; }]]), always = stage.draw;
  stage.draw = () => { always(); fuse.show(burnt); };
  fuse.show(false);
  const parts = () => on.map((p) => (p === null ? -1 : PADS[p][2])).sort().join(), is2 = (w, a, p) => () => !stage.held && !burnt && parts() === w && amps === a && plug === p;
  const go = (r, b, a, p) => () => { amps = a; plug = p; burnt = false; on[0] = on[1] = null; HOME.forEach((h, k) => { at[k] = [...h]; }); put(0, ...PADS[r]); put(1, ...PADS[b]); stage.update(); };
  return {
    checks: { volts: is2('1,2', false, true), amps: is2('0,1', true, false), gap: is2('0,1', false, false), beside: is2('1,2', true, true) },
    solve: { volts: go(2, 3, false, true), amps: go(0, 1, true, false), gap: go(0, 1, false, false), beside: go(2, 3, true, true) },
  };
});
