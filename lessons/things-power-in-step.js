// A generator seen from its end, lit by a flash in the beat of the grid: what runs in step stands still. A finger sets its speed and closes the switch when both arrows point the same way.
visual('things-power-in-step', (stage) => {
  const GRID = 50, NEAR = 15, MOST = 0.1, PULL = 1.6; // degrees and hertz inside which the switch may close; the grid holds the rotor as strongly as 1.6 times its full power
  let speed = 49.7, power = 0, turn = 140, rate = 0, joined = false, failed = 0, shake = 0, time = 0;
  const slip = () => speed - GRID, off = () => ((turn + 180) % 360 + 360) % 360 - 180, goal = () => Math.asin(power / 100 / PULL) * 360 / TAU;
  const late = () => Math.abs(off()) > NEAR, wrong = () => Math.abs(slip()) > MOST + 1e-9;
  function step(s) {
    time += s;
    shake = Math.max(0, shake - s);
    if (!joined) { turn += slip() * 360 * s; return; }
    // The grid holds the rotor like a spring: steam pushes it ahead, until the pull back is as strong.
    for (let k = 0; k < 4; k++) { rate += ((power / 100 - PULL * Math.sin(off() * TAU / 360)) * 1400 - rate * 3) * s / 4; turn += rate * s / 4; }
  }
  const still = () => (joined ? Math.abs(off() - goal()) < 0.3 && Math.abs(rate) < 0.5 : slip() === 0) && !shake;

  const W = 360, H = 312, CX = 112, CY = 112, R = 104, svg = stage.svg(W, H, 'A generator seen from its end, with a magnet that turns in it, a switch to the grid with a lamp, and the two voltages as waves');
  // The ring of iron with its three pairs of coils.
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area' });
  svg.add('circle', { cx: CX, cy: CY, r: R - 26, class: 'f', style: 'fill:var(--card)' });
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + TAU / 12; svg.add('circle', { cx: CX + (R - 13) * Math.cos(a), cy: CY + (R - 13) * Math.sin(a), r: 8, class: 'f solid', style: 'fill-opacity:.5' }); }
  const beat = svg.arrow('b heavy'), rotor = svg.group();
  rotor.add('path', { d: 'M-15 -48Q0 -58 15 -48V48Q0 58 -15 48Z', class: 'e area' });
  rotor.add('path', { d: 'M0 22V-34', class: 'e heavy' });
  rotor.add('path', { d: 'M0 -46L8 -30H-8Z', class: 'e solid' });
  rotor.add('circle', { r: 7, class: 'e solid' });
  const gap = svg.add('path', { class: 'e area plain' });
  // The way to the grid: a switch with a lamp across it.
  const SX = 268, UP = 74, DOWN = 126;
  svg.add('path', { d: `M${SX} ${UP}V20M${SX - 26} 34L${SX} 20L${SX + 26} 34M${SX - 34} 20H${SX + 34}`, class: 'b bold' });
  svg.add('text', { x: SX + 40, y: 30, class: 'b strong' }, 'grid');
  svg.add('path', { d: `M${SX} ${DOWN}V150H${CX + 96}`, class: 'e bold' });
  const blade = svg.add('path', { class: 'heavy', style: 'stroke:var(--text)' });
  for (const y of [UP, DOWN]) svg.add('circle', { cx: SX, cy: y, r: 4, style: 'fill:var(--text);stroke:none' });
  svg.add('path', { d: `M${SX} 62H${SX + 46}V88M${SX} 138H${SX + 46}V112`, class: 'f' });
  const glow = svg.add('circle', { cx: SX + 46, cy: 100, r: 21, class: 'b solid plain' }), lamp = svg.add('circle', { cx: SX + 46, cy: 100, r: 12, class: 'b' });
  svg.add('path', { d: `M${SX + 38} 92l16 16m0 -16l-16 16`, class: 'f' });
  const words = svg.add('text', { x: 356, y: 178, class: 'end strong' }), more = svg.add('text', { x: 356, y: 198, class: 'end' });
  // Both voltages, as they come.
  const WY = 264, A = 30, wave = (shift) => Array.from({ length: 61 }, (_, k) => `${k ? 'L' : 'M'}${6 + k * 5.8} ${round(WY - A * Math.cos(k / 60 * 2 * TAU + shift * TAU / 360), 1)}`).join('');
  svg.add('path', { d: `M6 ${WY}H354`, class: 'grid' });
  svg.add('path', { d: wave(0), class: 'b bold' });
  const two = svg.add('path', { class: 'e bold' });
  svg.add('text', { x: 6, y: 226 }, 'the two voltages');

  function draw() {
    const d = off(), a = d * TAU / 360, jolt = shake ? Math.sin(time * 60) * shake * 9 : 0;
    beat.to(CX, CY - R + 26, CX, CY - R - 3 + 2, 15);
    svg.set(rotor.root, { transform: `translate(${CX} ${CY}) rotate(${round(d + jolt, 1)})` });
    const p = (v, r) => `${round(CX + r * Math.sin(v), 1)} ${round(CY - r * Math.cos(v), 1)}`;
    svg.set(gap, { d: Math.abs(d) < 2 ? '' : `M${CX} ${CY}L${p(0, 70)}A70 70 0 0 ${d > 0 ? 1 : 0} ${p(a, 70)}Z`, style: 'fill-opacity:.18' });
    svg.set(blade, { d: joined ? `M${SX} ${DOWN}V${UP}` : `M${SX} ${DOWN}L${SX - 30} ${UP + 8}` });
    const light = joined ? 0 : Math.abs(Math.sin(a / 2));
    svg.set(glow, { style: `fill-opacity:${round(light * 0.55)}` });
    svg.set(lamp, { class: `b ${light > 0.15 ? 'solid' : ''}`, style: `fill-opacity:${round(light)}` });
    svg.set(two, { d: wave(d) });
    const s = slip();
    svg.set(words, { class: `end strong ${failed && !joined ? 'c' : ''}` }, joined ? 'Joined' : failed === 1 ? 'Too far apart' : failed === 2 ? 'Too fast past it' : 'Switch open');
    svg.set(more, {}, joined ? (power ? `${Math.round(d)}° ahead` : 'in step') : failed ? 'it opened again' : s === 0 ? 'just as fast' : s > 0 ? 'a little too fast' : 'a little too slow');
  }
  stage.drawn(draw);
  stage.numbers(() => (joined ? `[e:3000] turns a minute, as the [b:grid] | it gives **${power}%** of its power` : `[e:generator] ${say(speed * 60)} turns a minute | [b:grid] 3000`));
  const set = (v) => { speed = limit(snap(v, 0.05), 49.5, 50.5); failed = 0; };
  const fast = stage.slider({ label: 'Steam: sets the speed', color: 'e', min: 49.5, max: 50.5, step: 0.05, get: () => speed, set, say: (v) => `${say(v * 60)} a minute` });
  const strong = stage.slider({ label: 'Steam: sets the power', color: 'e', min: 0, max: 100, step: 5, get: () => power, set: (v) => { power = v; }, say: (v) => `${v}%` });
  const pair = () => { fast.show(!joined); strong.show(joined); };
  const close = () => {
    if (joined) { joined = false; speed = 50.1; power = 0; rate = 0; failed = 0; } else if (late()) { failed = 1; shake = 0.8; } else if (wrong()) { failed = 2; shake = 0.8; } else { joined = true; failed = 0; rate = 0; power = 0; }
    pair();
  };
  stage.buttons([[() => (joined ? 'Open the switch' : 'Close the switch'), close]]);
  pair();
  // The arrow goes on with the phone's animations off too, once something was moved: waiting for the right moment is the task.
  const run = stage.motion((s) => { step(s); draw(); if (still()) run.rest(); }, { held: false });
  stage.again.push(() => { if (!run.on && !still()) run.go(); });
  const join = (v) => () => { [joined, speed, turn, rate, failed, power] = [true, 50.1, 0, 0, 0, v]; if (v) turn = goal(); pair(); stage.update(); };
  const wait = async (film) => { await film.set(0, 50.1); await film.wait(((360 - off()) % 360) / 36 - 0.65 + (((360 - off()) % 360) / 36 < 0.7 ? 10 : 0)); await film.press('Close the switch', 1); };
  return {
    checks: { creep: () => !joined && slip() !== 0 && Math.abs(slip()) <= MOST + 1e-9, join: () => joined, power: () => joined && power >= 80 },
    solve: { creep: () => { [joined, speed, failed] = [false, 50.1, 0]; pair(); stage.update(); }, join: join(0), power: join(80) },
    film: { creep: async (film) => { await film.set(0, 50.1); await film.wait(2); }, join: wait, power: async (film) => { await film.set(1, 80); await film.wait(1.5); } },
  };
});
