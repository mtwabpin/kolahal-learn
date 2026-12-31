// Breathing: a finger pulls the diaphragm down and lets it up. The lungs follow it, and air goes in or out through the nose
// until the pressure inside is the same as outside. Beside it one air sac, where the blood picks up oxygen.
visual('biology-breath-diaphragm', (stage) => {
  const W = 360, H = 300, LEAST = 1.2, MOST = 6, REST = 2.5, EDGE = 262, MID = 112, HALF = 92, APEX = 66;
  // The room in the lungs in liters, and the air in them in liters of outside air. They are alike when the pressure is.
  let room = REST, air = REST, closed = 0;
  const pressure = () => air / room;

  // ---- Shapes ----

  const peak = () => 128 + (room - LEAST) / (MOST - LEAST) * 116;
  const dome = (x) => EDGE - (EDGE - peak()) * (1 - Math.abs((x - MID) / HALF) ** 2.4);
  /** The outer edge of a lung at a part of its height, as a distance from the middle. */
  const outer = (v) => 86 - 50 * (1 - v) ** 3, INNER = 15;
  /** A place in a lung: side -1 or 1, u from the inner to the outer edge, v from the top to the bottom. */
  function inLung(side, u, v) {
    const x = MID + side * (INNER + (outer(v) - INNER) * u);
    return [x, APEX + v * (dome(x) - 6 - APEX)];
  }
  const svg = stage.svg(W, H, 'A chest with two lungs and the diaphragm under them, and one air sac shown much larger');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('path', { d: `M${MID - 26} 34C${MID - 26} 52 22 42 12 84V290M${MID + 26} 34C${MID + 26} 52 202 42 212 84V290`, class: 'f', style: 'stroke-opacity:.6' });
  const lungs = [-1, 1].map(() => svg.add('path', { class: 'e', style: mix(20) }));
  const PIPE = `M${MID} 16V80M${MID} 80L${MID - 30} 108M${MID} 80L${MID + 30} 108`;
  svg.add('path', { d: PIPE, class: 'e', style: 'stroke-width:15' });
  svg.add('path', { d: PIPE, style: 'stroke:var(--card);stroke-width:11' });
  const dots = svg.add('path', { class: 'a', style: 'stroke-width:4.6' });
  // Places for the dots from a fixed row of numbers, so that it always looks the same.
  let seed = 11;
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647, places = [];
  while (places.length < 78) {
    const p = [places.length % 2 ? 1 : -1, 0.08 + 0.84 * next(), 0.09 + 0.86 * next()];
    if (places.every((o) => o[0] !== p[0] || Math.hypot((o[1] - p[1]) * 60, (o[2] - p[2]) * 130) > 9)) places.push(p);
    else if (next() < 0.02) places.push(p);
  }
  const plug = svg.add('path', { d: `M${MID - 14} 14H${MID + 14}`, class: 'c', style: 'stroke-width:6' });
  const flow = svg.arrow('a bold'), nose = svg.add('text', { x: MID + 20, y: 20 }, '');
  const muscle = svg.add('path', { class: 'b', style: 'stroke-width:6' });
  svg.add('text', { x: MID, y: 290, class: 'b middle' }, 'diaphragm');
  const halo = svg.add('circle', { cx: MID, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: MID, r: 8, class: 'b grip' });

  // One air sac.
  const X = 290, Y = 132;
  svg.add('text', { x: X, y: 34, class: 'middle' }, 'one air sac,');
  svg.add('text', { x: X, y: 50, class: 'middle' }, 'much larger');
  const links = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' }), small = svg.add('circle', { r: 5, class: 'f', style: 'stroke-width:2;fill:var(--card)' });
  const vessel = svg.add('path', { class: 'f', style: 'stroke-width:20;stroke-linecap:butt' }), within = svg.add('path', { style: 'stroke:var(--card);stroke-width:16.5;stroke-linecap:butt' });
  const sac = svg.add('circle', { cx: X, cy: Y, class: 'e', style: mix(20) }), mouth = svg.add('path', { style: 'stroke:var(--card);stroke-width:12;stroke-linecap:butt' });
  const cells = svg.group(), oxygen = svg.arrow('c bold'), waste = svg.arrow('f bold');
  svg.add('text', { x: X + 19, y: Y - 2, class: 'c strong middle' }, 'O₂');
  svg.add('text', { x: X - 17, y: Y - 2, class: 'f strong middle' }, 'CO₂');
  svg.add('text', { x: 238, y: 226, class: 'a' }, 'blood');
  svg.add('text', { x: 238, y: 242, class: 'a' }, 'comes');
  svg.add('text', { x: 350, y: 226, class: 'c end' }, 'and goes,');
  svg.add('text', { x: 350, y: 242, class: 'c end' }, 'with O₂');
  let stream = 0;

  function draw() {
    [-1, 1].forEach((side, i) => {
      const line = [];
      for (let k = 0; k <= 20; k++) line.push(inLung(side, 1, k / 20));
      for (let k = 20; k >= 0; k--) line.push(inLung(side, k / 20, 1));
      for (let k = 10; k >= 0; k--) line.push(inLung(side, 0, k / 10));
      svg.set(lungs[i], { d: `M${line.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z` });
    });
    svg.set(dots, { d: places.slice(0, Math.round(air * 13)).map((p) => `M${inLung(...p).map((v) => v.toFixed(1)).join(' ')}h.01`).join('') });
    const y = peak(), d = Array.from({ length: 41 }, (_, k) => { const x = MID - HALF + k / 40 * 2 * HALF; return `${x.toFixed(1)} ${dome(x).toFixed(1)}`; });
    svg.set(muscle, { d: `M${d.join('L')}` });
    svg.set(halo, { cy: y });
    svg.set(grip, { cy: y });
    svg.show(plug, closed === 1);
    svg.set(nose, {}, closed ? 'nose closed' : 'nose');
    const pull = room - air;
    if (closed || Math.abs(pull) < 0.03) flow.show(false);
    else { const l = 14 + 16 * limit(Math.abs(pull), 0, 1); if (pull > 0) flow.to(MID, 14, MID, 14 + l); else flow.to(MID, 14 + l, MID, 14); }

    const r = 30 + 15 * (room - LEAST) / (MOST - LEAST), R = r + 13, on = (a, q = R) => [X + q * Math.cos(a), Y + q * Math.sin(a)], at = (p) => p.map((v) => v.toFixed(1)).join(' ');
    svg.set(sac, { r });
    svg.set(mouth, { d: `M${X} ${Y - r - 14}V${Y - r + 3}` });
    const FROM = 2.75, TO = 0.39;
    const arc = `M${at(on(FROM + 0.35))}A${R} ${R} 0 0 0 ${at(on(TO - 0.35))}`;
    svg.set(vessel, { d: arc });
    svg.set(within, { d: arc });
    cells.clear();
    for (let i = 0; i < 9; i++) {
      const t = ((i + stream) % 9) / 9 + 0.05, a = FROM + 0.3 - t * (FROM - TO + 0.6), [x, y2] = on(a), full = t > 0.55;
      cells.add('circle', { cx: x, cy: y2, r: 5, class: full ? 'c solid' : 'a', style: `stroke-width:2.2;${full ? '' : 'fill:var(--card)'}` });
    }
    oxygen.to(...on(1.05, r - 17), ...on(1.05, R - 5), 10);
    waste.to(...on(2.09, R - 3), ...on(2.09, r - 17), 10);
    const from = inLung(1, 0.8, 0.45);
    svg.set(small, { cx: from[0], cy: from[1] });
    svg.set(links, { d: `M${from[0] + 3} ${from[1] - 4}L${X - r * 0.7} ${Y - r * 0.72}M${from[0] + 3} ${from[1] + 4}L${X - r - 20} ${Y + 14}` });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const p = pressure();
    return `Air in the lungs: **${say(air, 1)} L** | pressure inside: **${Math.abs(p - 1) < 0.005 ? 'as outside' : `${say(Math.abs(p - 1) * 100, 0)}% ${p < 1 ? 'lower' : 'higher'}`}**`;
  });
  stage.motion((s) => {
    stream = (stream + s * 0.9) % 9;
    if (!closed && air !== room) {
      air += (room - air) * Math.min(1, s * 5);
      if (Math.abs(room - air) < 0.01) air = room;
      stage.update();
    } else draw();
  }, { held: false });
  /** With the nose closed the muscle can't change the room by much. */
  function pull(v) {
    room = closed ? limit(v, air * 0.93, air * 1.1) : limit(v, LEAST, MOST);
    if (stage.calm && !closed) air = room;
  }
  stage.handle({
    at: () => [MID, peak()], to: (x, y) => pull(LEAST + (y - 128) / 116 * (MOST - LEAST)), way: 'upright',
    axes: [{ label: 'Diaphragm, down', min: LEAST, max: MOST, step: 0.1, get: () => room, set: pull, say: (v) => `${say(v, 1)} L in the lungs` }],
  });
  const shut = (i) => { closed = i; room = air = REST; };
  stage.choice({ label: 'The nose', options: ['Nose open', 'Nose closed'], get: () => closed, set: shut });
  const go = (i, v) => () => { shut(i); room = v; if (!i) air = v; stage.update(); };
  return {
    checks: { in: () => !closed && air > 5.7, out: () => !closed && air < 1.35, closed: () => closed === 1 && room > air * 1.085 },
    solve: { in: go(0, 6), out: go(0, LEAST), closed: go(1, REST * 1.1) },
  };
});
