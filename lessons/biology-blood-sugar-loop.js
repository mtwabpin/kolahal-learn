// Blood sugar as a loop: a finger pulls the level away, up or down, and lets go. The pancreas answers with one of two
// hormones, the liver takes sugar in or gives it out, and the level comes back. The line behind it shows how it went.
visual('biology-blood-sugar-loop', (stage) => {
  const W = 360, H = 312, GOAL = 5, LOW = 2.5, HIGH = 11, COUNT = 96, STEP = 0.1;
  let level = GOAL, insulin = 0, glucagon = 0, on = 0, trace = [], since = 0, top = GOAL, bottom = GOAL, back = '', shift = 0;
  let stored = 12;

  // ---- The loop ----

  /** One step of time: the hormones follow the level, and the level follows the hormones. */
  function step(s) {
    const off = level - GOAL, near = (now, to) => now + (to - now) * Math.min(1, s * 2.2);
    insulin = near(insulin, on === 0 ? Math.max(0, off) : 0);
    glucagon = near(glucagon, on === 0 ? Math.max(0, -off) : 0);
    if (stage.held) return;
    const by = (glucagon - insulin) * 0.75 * s;
    level += by;
    stored = limit(stored - by * 0.9, 4, 20);
  }
  const calmed = () => Math.abs(level - GOAL) < 0.06 && insulin + glucagon < 0.08;
  const push = () => { trace.push(level); if (trace.length > COUNT) trace.shift(); };
  /** What to remember of the way since the level was last at rest. */
  function look() {
    [top, bottom] = [Math.max(top, level), Math.min(bottom, level)];
    if (on !== 0 || stage.held || !calmed()) return false;
    if (top >= 8) back = 'up'; else if (bottom <= 3.5) back = 'down';
    [level, insulin, glucagon, top, bottom] = [GOAL, 0, 0, GOAL, GOAL];
    return true;
  }
  function settle() { for (let i = 0; i < 400; i++) { step(STEP); push(); if (look()) break; } }
  // Something to see at the start: a meal some time ago.
  level = 7.4;
  settle();
  trace = [...Array(16).fill(GOAL), 5.5, 6.2, 6.9, 7.3, ...trace].slice(-COUNT);
  while (trace.length < COUNT) trace.push(GOAL);
  [back, stored] = ['', 12];

  // ---- The picture ----

  const svg = stage.svg(W, H, 'The sugar in the blood over time, and the organs that keep it level');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const L = 32, R = 208, Y = (v) => 278 - (v - 2) / 10 * 262;
  svg.add('rect', { x: L, y: Y(8), width: R - L, height: Y(4) - Y(8), class: 'd area plain' });
  for (const v of [4, 6, 8, 10]) {
    svg.add('path', { d: `M${L} ${Y(v)}H${R}`, class: 'grid' });
    svg.add('text', { x: L - 6, y: Y(v) + 4, class: 'end' }, v);
  }
  svg.add('path', { d: `M${L} ${Y(12)}V${Y(2)}H${R}`, class: 'axis' });
  svg.add('text', { x: L + 6, y: Y(12) + 10 }, 'sugar in the blood, mmol/L');
  svg.add('text', { x: L + 6, y: Y(4) - 7, class: 'd' }, 'usual');
  svg.add('text', { x: R, y: 296, class: 'end' }, 'time: the last hours');
  const line = svg.add('path', { class: 'e', style: 'stroke-width:3' });
  const halo = svg.add('circle', { cx: R, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: R, r: 8, class: 'e grip' });
  // The pancreas above, the liver below, and between them the hormones on their way.
  const X = 296;
  svg.add('path', { d: `M${X - 46} 42C${X - 50} 22 ${X - 24} 20 ${X - 6} 26S${X + 44} 14 ${X + 52} 24S${X + 20} 50 ${X - 6} 48S${X - 42} 60 ${X - 46} 42Z`, class: 'f', style: mix(24) });
  svg.add('text', { x: X, y: 13, class: 'middle' }, 'pancreas');
  svg.add('path', { d: `M${X - 58} 204C${X - 60} 176 ${X - 20} 170 ${X + 10} 174S${X + 60} 178 ${X + 56} 196S${X + 14} 236 ${X - 14} 254S${X - 56} 246 ${X - 58} 204Z`, class: 'f', style: mix(24) });
  svg.add('text', { x: X, y: 276, class: 'middle' }, 'liver, with sugar');
  svg.add('text', { x: X, y: 292, class: 'middle' }, 'in store');
  const hormones = svg.group(), name = svg.add('text', { x: X, y: 126, class: 'strong middle' }), does = [0, 1].map((n) => svg.add('text', { x: X, y: 144 + n * 16, class: 'middle' }));
  const store = svg.group(), flow = svg.arrow('e bold');

  function draw() {
    if (stage.calm && !stage.held && on === 0 && !calmed()) settle();
    const w = (R - L) / (COUNT - 1);
    svg.set(line, { d: `M${trace.map((v, i) => `${(L + i * w).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}L${R} ${Y(level).toFixed(1)}` });
    svg.set(halo, { cy: Y(level) });
    svg.set(grip, { cy: Y(level) });
    hormones.clear();
    const much = Math.max(insulin, glucagon), color = insulin >= glucagon ? 'a' : 'b', some = much > 0.12, count = some ? limit(Math.ceil(much * 4), 2, 14) : 0;
    for (let i = 0; i < count; i++) {
      const x = X - 42 + (0.2 + i * 0.7549) % 1 * 86, y = 60 + (i * 0.5698 + shift * 0.8) % 1 * 48;
      if (color === 'a') hormones.add('circle', { cx: x, cy: y, r: 4, class: 'a solid' });
      else hormones.add('path', { d: `M${x - 4.5} ${y + 4}h9l-4.5 -8Z`, class: 'b solid' });
    }
    const off = on === 1;
    svg.set(name, { class: `${some ? color : 'f'} strong middle` }, off ? 'no hormones' : some ? (color === 'a' ? 'insulin' : 'glucagon') : 'hardly any');
    does.forEach((t, n) => svg.set(t, {}, off ? ['nothing answers', ''][n] : some ? (color === 'a' ? ['take sugar in', ''] : ['give sugar out', ''])[n] : ['hormones now', ''][n]));
    store.clear();
    for (let i = 0; i < Math.round(stored); i++) {
      const row = Math.floor(i / 5), x = X - 38 + (i % 5) * 17 + (row % 2) * 8 - row * 1.5, y = 232 - row * 13;
      store.add('path', { d: `M${x + 6} ${y}l-3 5.2h-6l-3 -5.2l3 -5.2h6Z`, class: 'e solid', style: 'stroke-width:1' });
    }
    if (!some || stage.held) flow.show(false);
    else if (color === 'a') flow.to(R + 12, 200, X - 62, 200); else flow.to(X - 62, 200, R + 12, 200);
  }
  stage.drawn(draw);
  stage.numbers(() => `Sugar in the blood: **${say(level, 1)} mmol/L**`);
  const motion = stage.motion((s) => {
    step(s);
    shift += s;
    since += s;
    let rests = false;
    while (since > STEP) { since -= STEP; push(); }
    if (on === 0) rests = look();
    // With no hormones the level stays where it is. The line goes on until that can be seen.
    else if (!stage.held && trace.length === COUNT && trace.slice(-40).every((v) => Math.abs(v - level) < 0.02)) rests = true;
    if (rests) motion.rest();
    stage.update();
  }, { go: false, held: false });
  const pull = (v) => {
    level = limit(v, LOW, HIGH);
    if (stage.calm) { if (stage.held) step(1); push(); } else motion.go();
    look();
  };
  stage.handle({
    at: () => [R, Y(level)], to: (x, y) => pull(2 + (278 - y) / 262 * 10), way: 'upright',
    axes: [{ label: 'Sugar in the blood', min: LOW, max: HIGH, step: 0.5, get: () => level, set: pull, say: (v) => `${say(v, 1)} mmol/L` }],
  });
  const change = (i) => { on = i; [insulin, glucagon, top, bottom, back] = [0, 0, level, level, '']; if (!stage.calm) motion.go(); };
  stage.choice({ label: 'The hormones', options: ['With hormones', 'Without'], get: () => on, set: change });
  /** As a finger does it: away in a few steps, then let go. */
  const away = (i, to) => () => {
    change(i);
    motion.rest();
    level = GOAL;
    for (let k = 1; k <= 8; k++) { level = GOAL + (to - GOAL) * k / 8; push(); look(); }
    if (i) for (let k = 0; k < 40; k++) push(); else settle();
    stage.update();
  };
  /** A finger pulls the level away, and waits until it is back. */
  const film = (to) => async (finger) => { await finger.move([R, Y(level)], [R, Y(to)], 0.9); await finger.wait(4.6); };
  return {
    checks: { up: () => back === 'up', down: () => back === 'down', without: () => on === 1 && !stage.held && level >= 8 },
    solve: { up: away(0, 9.5), down: away(0, 3), without: away(1, 9.5) },
    film: { up: film(9.5), down: film(3) },
  };
});
