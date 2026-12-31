// A transformer: two coils on one ring of iron. A finger pulls the end of a coil and so winds more or fewer turns. The current that goes back and
// forth makes a field that goes back and forth in the iron, and that makes a voltage in every turn of the second coil.
visual('physics-transformer-turns', (stage) => {
  const W = 360, H = 262, FROM = 58, PITCH = 7, FEWEST = 4, MOST = 20, GIVEN = 12, LAMP = 6, LEGS = [112, 248], TOP = 34, BOTTOM = 218;
  const turns = [10, 15];
  let battery = 0, phase = 0.9;
  const second = () => (battery ? 0 : GIVEN * turns[1] / turns[0]);
  // The voltage is largest while the field changes fastest, which is when the field is 0.
  const wave = () => (battery ? 1 : Math.cos(phase)), flux = () => (battery ? 1 : Math.sin(phase));

  const svg = stage.svg(W, H, 'A ring of iron with a coil on each side, a source on the left and a lamp on the right');
  svg.add('path', { d: `M${LEGS[0]} ${TOP}H${LEGS[1]}V${BOTTOM}H${LEGS[0]}Z`, style: 'stroke:var(--line);stroke-width:30;stroke-linejoin:round' });
  const core = svg.arrow('d heavy'), back = svg.arrow('d heavy');
  const coils = ['a', 'b'].map((c) => svg.add('path', { class: `${c} bold`, style: 'stroke-width:3.5' })), wires = ['a', 'b'].map((c) => svg.add('path', { class: `${c} bold` }));
  const counts = ['a', 'b'].map((c, i) => svg.add('text', { x: LEGS[i] + (i ? -26 : 26), y: 132, class: `${c} strong ${i ? 'end' : ''}` }));
  svg.add('text', { x: 180, y: 67, class: 'd middle' }, 'field');
  const source = svg.group(), arrows = [svg.arrow('a heavy'), svg.arrow('b heavy')];
  source.add('circle', { cx: 38, cy: 126, r: 18, class: 'a bold', style: 'fill:var(--card)' });
  const waves = source.add('path', { d: 'M27 126c4 -11 8 -11 11 0s7 11 11 0', class: 'a bold' });
  const cell = svg.group();
  cell.add('rect', { x: 18, y: 117, width: 40, height: 18, style: 'fill:var(--card);stroke:none' });
  cell.add('path', { d: 'M22 121H54', class: 'a bold' });
  cell.add('path', { d: 'M30 131H46', class: 'a heavy' });
  const glow = svg.add('circle', { cx: 316, cy: 126, r: 29, class: 'b solid plain' });
  svg.add('circle', { cx: 316, cy: 126, r: 18, class: 'b bold', style: 'fill:var(--card)' });
  const bulb = svg.add('circle', { cx: 316, cy: 126, r: 18, class: 'b solid bold' });
  svg.add('path', { d: 'M303.5 113.5l25 25M328.5 113.5l-25 25', class: 'b bold' });
  const note = svg.add('text', { x: 350, y: 256, class: 'b end' });
  svg.add('text', { x: 6, y: 256, class: 'a' }, '12 V');
  const knobs = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  const end = (i) => [LEGS[i] + (i ? 30 : -30), FROM + turns[i] * PITCH];
  function draw() {
    turns.forEach((n, i) => {
      const x = LEGS[i], out = i ? 1 : -1, [ex, ey] = end(i), far = i ? 316 : 38;
      let d = `M${x + out * 30} ${FROM}H${x + out * 18}`;
      for (let k = 0; k < n; k++) d += `M${x + out * 18} ${FROM + k * PITCH}L${x - out * 18} ${FROM + k * PITCH + 4}`;
      svg.set(coils[i], { d: `${d}M${x + out * 18} ${ey}H${ex}` });
      svg.set(wires[i], { d: `M${x + out * 30} ${FROM}H${far}V108M${far} 144V228H${ex}V${ey}` });
      svg.set(counts[i], {}, `${n}`);
      knobs[i].forEach((c) => svg.set(c, { cx: ex, cy: ey }));
    });
    // The field runs around the ring: along the top one way, along the bottom the other.
    const f = flux() * 44;
    core.to(180 - f, TOP, 180 + f, TOP);
    back.to(180 + f, BOTTOM, 180 - f, BOTTOM);
    // The voltages, as arrows beside the source and the lamp, half as tall for half as many volts.
    [[8, GIVEN], [354, second()]].forEach(([x, v], i) => { const l = limit(v * 1.6, 0, 74) * wave(); arrows[i].to(x, 126 + l, x, 126 - l); });
    source.root.style.display = battery ? 'none' : '';
    svg.show(waves, !battery);
    svg.show(cell, battery);
    const light = limit(second() / LAMP, 0, 1.5);
    svg.set(glow, { r: 18 + 11 * light, style: `fill-opacity:${light < 0.3 ? 0 : 0.28}` });
    svg.set(bulb, { style: `fill-opacity:${round(light < 0.3 ? 0 : Math.min(light, 1) * 0.85)}` });
    svg.set(note, {}, second() > LAMP * 1.15 ? 'too much for it' : 'a lamp for 6 V');
  }
  const run = stage.motion((s) => { phase = (phase + s * 3) % TAU; draw(); });
  stage.drawn(draw);
  stage.numbers(() => `${battery ? 'Steady' : 'Alternating'} [a:12 V] on ${turns[0]} turns | [b:${is(second(), 1).replace('= ', '')} V] on ${turns[1]} turns`);
  turns.forEach((_, i) => {
    const set = (n) => { turns[i] = limit(Math.round(n), FEWEST, MOST); };
    stage.handle({ at: () => end(i), way: 'upright', to: (x, y) => set((y - FROM) / PITCH), axes: [{ label: `Turns of the ${i ? 'second' : 'first'} coil`, min: FEWEST, max: MOST, step: 1, get: () => turns[i], set }] });
  });
  stage.choice({ label: 'The source', options: ['Alternating', 'Battery'], get: () => battery, set: (k) => { battery = k; if (k) run.rest(); else if (!stage.calm) run.go(); } });
  const set = (a, b, k) => () => { [turns[0], turns[1], battery] = [a, b, k]; stage.update(); };
  const gives = (v) => !stage.held && !battery && Math.abs(second() - v) < 0.05;
  return {
    checks: { lamp: () => gives(LAMP), more: () => gives(36), steady: () => battery === 1 },
    solve: { lamp: set(10, 5, 0), more: set(5, 15, 0), steady: set(5, 15, 1) },
  };
});
