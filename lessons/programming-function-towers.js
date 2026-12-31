// A function: one description of a tower, called three times with another number. A finger pulls a tower up, and its call changes.
visual('programming-function-towers', (stage) => {
  const W = 360, H = 304, GROUND = 174, FLOOR = 22, TOP = 22, HALF = 28, PLACES = [66, 180, 294], COLORS = ['a', 'b', 'd'];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  const calls = [3, 3, 3];
  let extra = 0, flag = false, at = -1, clock = 0; // at: the step of the run that is shown, -1 when all is built

  const floors = (i) => calls[i] + extra;
  /** Every step of a run, in order: { call, line, built, top } with line 0 to 3 of the function, or -1 for the call itself. */
  function steps() {
    const out = [];
    calls.forEach((_, call) => {
      out.push({ call, line: -1, built: 0 }, { call, line: 0, built: 0 });
      for (let k = 1; k <= floors(call); k++) out.push({ call, line: 1, built: k - 1 }, { call, line: 2, built: k });
      out.push({ call, line: 3, built: floors(call), top: true });
    });
    return out;
  }

  const svg = stage.svg(W, H, 'Three towers, the function that builds a tower, and the three calls of it');
  svg.add('line', { x1: 6, x2: W - 6, y1: GROUND, y2: GROUND, class: 'axis' });
  const town = svg.group(), words = svg.group();
  function tower(i, built, top) {
    const x = PLACES[i], c = COLORS[i], y = GROUND - built * FLOOR;
    for (let k = 0; k < built; k++) {
      const low = GROUND - (k + 1) * FLOOR;
      town.add('rect', { x: x - HALF, y: low, width: HALF * 2, height: FLOOR, class: `${c} area` });
      for (const dx of [-14, 0, 14]) town.add('rect', { x: x + dx - 3.5, y: low + 6, width: 7, height: 9, rx: 1, class: `${c} solid plain` });
    }
    if (!top) return;
    if (flag) town.add('path', { d: `M${x} ${y}V${y - TOP}M${x} ${y - TOP}h24l-6 6l6 6h-24`, class: `${c} area bold` });
    else town.add('path', { d: `M${x - HALF - 5} ${y}L${x} ${y - TOP}L${x + HALF + 5} ${y}Z`, class: `${c} area` });
    if (at < 0) {
      town.add('circle', { cx: x, cy: y - TOP, r: 14, class: `${c} halo` });
      town.add('circle', { cx: x, cy: y - TOP, r: 8, class: `${c} grip` });
    }
  }
  const row = (k) => 223 + k * 22;
  function draw() {
    const now = at < 0 ? null : steps()[at];
    town.clear();
    words.clear();
    calls.forEach((_, i) => {
      if (!now || i < now.call) tower(i, floors(i), true);
      else if (i === now.call) tower(i, now.built, now.top);
    });
    words.add('text', { x: 6, y: 197 }, 'The function');
    words.add('text', { x: 272, y: 197 }, 'The calls');
    words.add('rect', { x: 3, y: 204, width: 262, height: 96, rx: 10, class: 'f area', style: 'fill-opacity:.1;stroke:none' });
    words.add('rect', { x: 269, y: 204, width: 88, height: 96, rx: 10, class: 'f area', style: 'fill-opacity:.1;stroke:none' });
    const lines = [[0, 'def tower(floors):'], [1, `for i in range(floors${extra ? ' + 1' : ''}):`], [2, 'add_floor()'], [1, flag ? 'add_flag()' : 'add_roof()']];
    lines.forEach(([deep, text], k) => {
      if (now?.line === k) words.add('rect', { x: 6, y: row(k) - 15, width: 256, height: 21, rx: 6, class: 'e area' });
      words.add('text', { x: 10 + deep * 14, y: row(k), style: MONO }, text);
    });
    calls.forEach((n, i) => {
      if (now?.call === i) words.add('rect', { x: 272, y: row(i) - 15, width: 82, height: 21, rx: 6, class: `${COLORS[i]} area` });
      words.add('text', { x: 278, y: row(i), class: COLORS[i], style: `${MONO};fill:var(--c);font-weight:700` }, `tower(${n})`);
    });
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 0.4) return;
    clock = 0;
    at++;
    if (at >= steps().length) { at = -1; run.rest(); }
    stage.update();
  }, { go: false });
  const whole = () => { at = -1; run.rest(); };
  stage.drawn(draw);
  calls.forEach((_, i) => stage.handle({
    at: () => [PLACES[i], GROUND - floors(i) * FLOOR - TOP], way: 'upright',
    to: (x, y) => { calls[i] = limit(Math.round((GROUND - TOP - y) / FLOOR) - extra, 1, 5); whole(); },
    axes: [{ label: `The number in call ${i + 1}`, min: 1, max: 5, step: 1, get: () => calls[i], set: (v) => { calls[i] = v; whole(); } }],
  }));
  stage.numbers(() => {
    if (at < 0) return `1 function, 3 calls: ${calls.map((_, i) => floors(i)).join(', ')} floors`;
    const { call, line } = steps()[at], n = calls[call];
    return [`tower(${n}) is called`, `In this call, floors is ${n}`, 'Once more for each floor', 'A floor is added', flag ? 'The flag, and back to the calls' : 'The roof, and back to the calls'][line + 1];
  });
  stage.choice({ label: 'Second line of the function', options: ['range(floors)', 'range(floors + 1)'], get: () => extra, set: (v) => { extra = v; whole(); } });
  const loops = stage.controls.lastElementChild;
  stage.choice({ label: 'Last line of the function', options: ['add_roof()', 'add_flag()'], get: () => Number(flag), set: (v) => { flag = v === 1; whole(); } });
  // Code on the buttons, narrow enough for two of them side by side.
  for (const b of [...loops.children, ...stage.controls.lastElementChild.children]) b.style.cssText = 'font-family:var(--mono);font-size:13px;padding:0 4px;white-space:nowrap';
  stage.buttons([['Run', () => { at = 0; clock = 0; run.go(); }], ['Step', () => { run.rest(); at = at + 1 >= steps().length ? -1 : at + 1; }]]);
  const set = (list, more, top) => () => { calls.splice(0, 3, ...list); [extra, flag] = [more, top]; whole(); stage.update(); };
  return {
    checks: { heights: () => calls.join() === '2,5,3', flags: () => flag, more: () => extra === 1 && calls.join() === '2,5,3' },
    solve: { heights: set([2, 5, 3], 0, false), flags: set([2, 5, 3], 0, true), more: set([2, 5, 3], 1, true) },
  };
});
