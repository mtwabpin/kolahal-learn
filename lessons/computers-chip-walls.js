// A switch that is off: a hill keeps the electrons back. A finger makes the gate shorter, and pulls it down over the sides of the channel, which then stands like a wall.
visual('computers-chip-walls', (stage) => {
  const TALL = 40, OXIDE = 1, RATIO = 3, SOURCE = 0.6, DRAIN = 0.7, DECADE = 0.06; // nm, nm, how much better silicon carries a field than the oxide, V, V, V for ten times the current
  let long = 60, down = 0, thick = 7; // nm: the gate along the current, how far it reaches down the sides, and the wall across
  /** How deep source and drain reach in under the gate, in nm: small when much of the edge is covered. */
  const reach = () => Math.sqrt(RATIO * OXIDE * thick * TALL / (thick + 2 * down));
  /** The voltage in the channel at x nm, with the gate at 0: a sum of what comes from the source and from the drain. */
  const volts = (x) => { const r = reach(); return (SOURCE * Math.sinh((long - x) / r) + (SOURCE + DRAIN) * Math.sinh(x / r)) / Math.sinh(long / r); };
  const hill = () => { let low = 9; for (let k = 0; k <= 400; k++) low = Math.min(low, volts(k / 400 * long)); return Math.max(0, SOURCE - low); };
  const leak = () => 10 ** ((SOURCE - hill()) / DECADE);
  const times = (v) => (v < 9.5 ? say(v, 1) : v < 950 ? say(Number(v.toPrecision(2)), 0) : v < 9.5e5 ? `${say(Number((v / 1e3).toPrecision(2)), 0)} thousand` : v < 9.5e8 ? `${say(Number((v / 1e6).toPrecision(2)), 0)} million` : `${say(Number((v / 1e9).toPrecision(2)), 0)} billion`);

  const W = 360, H = 312, MM = 3.9, CX = 76, TOP = 66, BASE = TOP + TALL * MM, X0 = 190, PX = 2.4, MID = 152, V = 100;
  const svg = stage.svg(W, H, 'On the left the channel cut across, with the gate over it. On the right the hill between source and drain'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const half = thick * MM / 2, ox = 4, gate = 13, foot = TOP + down * MM;
    g.add('text', { x: 8, y: 18, class: 'strong' }, 'Cut across');
    g.add('rect', { x: 14, y: BASE, width: 124, height: 24, class: 'f area plain' });
    g.add('rect', { x: CX - half, y: TOP, width: 2 * half, height: BASE - TOP + 1, class: 'a area bold' });
    const o = half + ox, e = o + gate;
    g.add('path', { d: `M${CX - o} ${foot}V${TOP - ox}H${CX + o}V${foot}H${CX + e}V${TOP - ox - gate}H${CX - e}V${foot}Z`, class: 'e solid plain' });
    g.add('path', { d: `M${CX + e} ${foot}H${CX + e + 16}`, class: 'e bold' });
    g.add('circle', { cx: CX + e + 20, cy: foot, r: 14, class: 'e halo' });
    g.add('circle', { cx: CX + e + 20, cy: foot, r: 8, class: 'e grip' });
    g.add('text', { x: CX - e - 5, y: TOP - 9, class: 'e end' }, 'gate');
    g.add('text', { x: CX, y: BASE + 17, class: 'middle' }, 'silicon');
    // The hill, as the electrons meet it.
    const end = X0 + long * PX, Y = (v) => MID - (SOURCE - v) * V;
    g.add('text', { x: X0 - 20, y: 18, class: 'strong' }, 'Along the current');
    g.add('path', { d: `M${X0} ${Y(0)}H${end}`, class: 'f dashed' });
    let d = `M${X0 - 24} ${MID}H${X0}`;
    for (let k = 0; k <= 80; k++) d += `L${round(X0 + k / 80 * long * PX, 1)} ${round(Y(volts(k / 80 * long)), 1)}`;
    d += `H${Math.max(end + 8, 352)}`;
    g.add('path', { d: `${d}V246H${X0 - 24}Z`, class: 'a area plain' });
    g.add('path', { d, class: 'a bold', style: 'fill:none' });
    for (let k = 0; k < 6; k++) g.add('circle', { cx: X0 - 20 + (k % 3) * 8, cy: MID - 5 - Math.floor(k / 3) * 8, r: 3, class: 'c solid plain' });
    // The more leaks, the more electrons are on their way over the hill: one for each factor of 10 or so.
    const over = Math.round(limit(Math.log10(leak()), 0, 9));
    for (let k = 0; k < over; k++) { const x = (k + 0.5) / over * long; g.add('circle', { cx: X0 + x * PX, cy: Y(volts(x)) - 6, r: 3, class: 'c solid plain' }); }
    g.add('path', { d: `M${X0} 254V264M${X0} 259H${end}`, class: 'e bold' });
    g.add('circle', { cx: end, cy: 259, r: 14, class: 'e halo' });
    g.add('circle', { cx: end, cy: 259, r: 8, class: 'e grip' });
    g.add('text', { x: X0 - 22, y: 236 }, 'source');
    g.add('text', { x: 352, y: 300, class: 'end' }, `gate ${long} nm long`);
  });
  stage.numbers(() => `When off, it leaks [c:${times(leak())}] times as much as with the full hill`);
  const setLong = (v) => { long = limit(Math.round(v), 12, 60); }, setDown = (v) => { down = limit(Math.round(v), 0, TALL); }, nm = (v) => `${say(v, 0)} nm`;
  stage.handle({ at: () => [CX + thick * MM / 2 + 37, TOP + down * MM], to: (x, y) => setDown((y - TOP) / MM), way: 'upright', axes: [{ label: 'How far the gate reaches down the sides', min: 0, max: TALL, step: 1, get: () => down, set: setDown, say: nm }] });
  stage.handle({ at: () => [X0 + long * PX, 259], to: (x) => setLong((x - X0) / PX), way: 'sideways', axes: [{ label: 'Length of the gate', min: 12, max: 60, step: 1, get: () => long, set: setLong, say: nm }] });
  stage.slider({ label: 'Thickness of the wall', color: 'a', min: 4, max: 12, step: 1, get: () => thick, set: (v) => { thick = v; }, say: nm });
  const go = (l, d, t) => () => { [long, down, thick] = [l, d, t]; stage.update(); };
  return {
    checks: { short: () => !stage.held && leak() > 1e6, walls: () => !stage.held && long <= 30 && leak() < 10, thin: () => !stage.held && long <= 18 && leak() < 10 },
    solve: { short: go(24, 0, 7), walls: go(24, 40, 7), thin: go(18, 40, 4) },
  };
});
