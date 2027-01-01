// A cut through a field-effect transistor. A finger raises the voltage of the gate: first the holes under it go away, then electrons gather and join source and drain.
visual('engineering-fet-channel', (stage) => {
  // A p-type body with 1.35 · 10^17 boron atoms in each cm³, 20 nm of silicon dioxide, a gate of n-type silicon. Volts, and charges divided by the capacitance of the oxide, in volts too.
  const FLAT = -0.984, BEND = 0.849, BODY = 1.226, DEEP = 90, K = 1, VDS = 0.1; // K in mA/V²
  const VTH = FLAT + BEND + BODY * Math.sqrt(BEND); // 0.99 V
  let volts = 0;
  /** How far the surface is bent. It grows with the gate until the channel is there, and then stays. */
  const bent = (v) => (v <= FLAT ? 0 : Math.min(BEND, ((-BODY + Math.sqrt(BODY ** 2 + 4 * (v - FLAT))) / 2) ** 2));
  const fixed = (v) => BODY * Math.sqrt(bent(v)), deep = (v) => DEEP * Math.sqrt(bent(v) / BEND), free = (v) => Math.max(0, v - VTH);
  const amps = (v) => (free(v) > VDS ? K * (free(v) * VDS - VDS ** 2 / 2) : K / 2 * free(v) ** 2);

  const W = 360, H = 290, TOP = 104, UNIT = 6, svg = stage.svg(W, H, 'A cut through a field-effect transistor, with the charges under its gate');
  const Y = (v) => 212 - v * 45;
  svg.add('path', { d: `M50 ${Y(-1)}V${Y(3.5)}`, class: 'axis' });
  for (let v = -1; v <= 3; v++) { svg.add('path', { d: `M44 ${Y(v)}H50`, class: 'axis' }); svg.add('text', { x: 32, y: Y(v) + 5, class: 'end' }, `${say(v)} V`); }
  const wire = svg.add('path', { class: 'b bold', style: 'fill:none' });
  // The body, and in it the zone without holes. What lies over the body hides it.
  svg.add('rect', { x: 84, y: TOP, width: 268, height: 158, class: 'c area plain', style: 'fill-opacity:.14' });
  const CARD = 'fill:var(--card)', zone = svg.add('rect', { x: 140, y: TOP, width: 156, class: 'plain', style: CARD });
  for (const x of [84, 278]) svg.add('path', { d: `M${x} ${TOP}H${x + 74}V${TOP + 50}q0 12 -12 12H${x + 12}q-12 0 -12 -12Z`, class: 'plain', style: CARD });
  for (const x of [96, 290]) svg.add('path', { d: `M${x} ${TOP}H${x + 50}V${TOP + 38}q0 10 -10 10H${x + 10}q-10 0 -10 -10Z`, class: 'a area' });
  const loose = [[106, 116], [122, 124], [137, 114], [110, 138], [132, 140]];
  for (const [x, y] of loose) for (const s of [0, 194]) svg.add('circle', { cx: x + s, cy: y, r: 3.5, class: 'a solid plain' });
  svg.add('rect', { x: 84, y: TOP, width: 268, height: 158, class: 'f', style: 'fill:none' });
  const holes = [];
  for (let y = TOP + 12; y < 258; y += 24) for (let x = 96; x < 350; x += 27) holes.push([x, y, svg.add('path', { d: `M${x - 4} ${y}h8M${x} ${y - 4}v8`, class: 'c bold' })]);
  const ions = Array.from({ length: 7 }, () => svg.add('path', { class: 'f bold' }));
  const inside = Array.from({ length: 16 }, () => svg.add('circle', { cy: TOP + 6, r: 3.8, class: 'a solid plain' }));
  // Oxide and gate, and the contacts of source and drain.
  svg.add('rect', { x: 142, y: 94, width: 152, height: 10, class: 'f area plain', style: 'fill-opacity:.55' });
  svg.add('rect', { x: 142, y: 60, width: 152, height: 34, class: 'b area' });
  const plus = Array.from({ length: 24 }, (_, i) => svg.add('path', { d: `M${150 + (i % 12) * 12.4 - 3.5} ${i < 12 ? 84 : 70}h7M${150 + (i % 12) * 12.4} ${i < 12 ? 80.5 : 66.5}v7`, class: 'b bold' }));
  for (const [x, a, b] of [[112, 'source', '0 V'], [324, 'drain', `${VDS} V`]]) {
    svg.add('rect', { x: x - 15, y: 98, width: 30, height: 6, class: 'f solid plain' });
    svg.add('text', { x, y: 72, class: 'middle' }, a);
    svg.add('text', { x, y: 90, class: 'middle' }, b);
  }
  const said = svg.add('text', { x: 226, y: 48, class: 'b strong' });
  svg.add('text', { x: 218, y: 282, class: 'middle' }, 'p-type silicon');
  const halo = svg.add('circle', { cx: 50, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 50, r: 8, class: 'b grip' });
  let drift = 0;
  const many = () => Math.round(UNIT * free(volts));
  /** The electrons of the channel, evenly along it: they go from the source to the drain. */
  function flow() { const n = many(); inside.forEach((e, i) => { svg.show(e, i < n); if (i < n) svg.set(e, { cx: round(148 + ((i + 0.5 + drift) % n) / n * 140, 1) }); }); }
  stage.drawn(() => {
    const w = deep(volts) * 0.72, n = Math.round(UNIT * fixed(volts));
    svg.set(wire, { d: `M50 ${Y(volts)}V30H218V60` });
    svg.set(zone, { height: w });
    for (const [x, y, e] of holes) svg.show(e, !((x > 138 && x < 300 && y < TOP + w + 4) || ((x < 162 || x > 274) && y < TOP + 64)));
    ions.forEach((e, i) => { const x = 148 + (i + 0.5) / Math.max(1, n) * 140, y = TOP + Math.max(18, w * (i % 2 ? 0.45 : 0.82)); svg.show(e, i < n); svg.set(e, { d: `M${x - 3.5} ${y}h7M${x - 7} ${y}a7 7 0 1 0 14 0a7 7 0 1 0 -14 0`, style: 'fill:none;stroke-width:1.5' }); });
    plus.forEach((e, i) => svg.show(e, i < n + many()));
    svg.set(said, {}, `gate ${say(volts, 1)} V`);
    for (const e of [halo, grip]) svg.set(e, { cy: Y(volts) });
    flow();
  });
  stage.motion((s) => { if (many()) { drift = (drift + s * 1.2) % many(); flow(); } });
  stage.numbers(() => `[e:current] ${is2(amps(volts))} mA | channel ${free(volts) > 0.05 ? `≈ ${say(Math.round(1000 / K / free(volts) / 10) * 10)} Ω` : 'closed'}`);
  function is2(i) { return i < 0.001 ? '0' : `≈ ${i.toFixed(2)}`; }
  const set = (v) => { volts = limit(snap(v, 0.1), -1, 3.5); };
  stage.handle({ at: () => [50, Y(volts)], to: (x, y) => set((212 - y) / 45), way: 'upright', axes: [{ label: 'Voltage of the gate', min: -1, max: 3.5, step: 0.1, get: () => volts, set, say: (v) => `${say(v, 1)} V` }] });
  const solve = (v) => () => { set(v); stage.update(); }, near = (a, b) => !stage.held && volts > a - 0.01 && volts < b + 0.01;
  return {
    checks: { empty: () => near(0.5, 0.9), first: () => near(1.1, 1.3), twice: () => near(3, 3) },
    solve: { empty: solve(0.6), first: solve(1.2), twice: solve(3) },
  };
});
