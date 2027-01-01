// A flash cell cut open. A finger pulls the voltage of its gate: far up, electrons come through the thin wall and stay, far down they leave again. In between they only change whether a current flows.
visual('computers-cells-wall', (stage) => {
  const MOST = 20, READ = [2, 4], FREE = 1, EACH = 0.25; // electrons drawn. FREE: from this voltage on an empty cell conducts, and each electron puts it up by EACH
  let gate = 0, held = 0, full = false;
  const opens = () => FREE + held * EACH, flows = () => gate > opens() + 1e-9;
  /** Electrons through the wall in a second: nothing to be seen below 12 V, then more with each volt, as the exponential of the field. */
  const speed = () => (Math.abs(gate) < 12 ? 0 : 16 * Math.exp((Math.abs(gate) - 20) / 3));
  const goal = () => (gate >= 12 ? MOST : gate <= -12 ? 0 : held);
  const noise = (k) => ((Math.sin(k * 12.9898) * 43758.5453) % 1 + 1) % 1;

  const W = 360, H = 316, SCALE = 40, Y = (v) => 156 - v * 6.6, LEFT = 104, RIGHT = 350, STORE = [128, 164], THIN = 180;
  const svg = stage.svg(W, H, 'A cell with its gate above, a storage layer between two insulating walls, and a channel below'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text)';
  let clock_ = 0;
  function draw() {
    shapes.clear();
    const moving = speed() > 0 && Math.abs(held - goal()) > 0.01, on = flows();
    // The scale of the gate.
    shapes.add('path', { d: `M${SCALE} ${Y(20)}V${Y(-20)}`, class: 'axis' });
    for (const v of [20, 10, 0, -10, -20]) { shapes.add('path', { d: `M${SCALE - 5} ${Y(v)}h10`, class: 'axis' }); if (Math.abs(v - gate) > 2.6) shapes.add('text', { x: SCALE - 9, y: Y(v) + 5, class: 'end' }, say(v)); }
    shapes.add('rect', { x: SCALE - 3, y: Y(READ[1]), width: 6, height: Y(READ[0]) - Y(READ[1]), class: 'd solid plain' });
    shapes.add('path', { d: `M${SCALE} ${Y(gate)}H78V82H${LEFT + 20}`, class: 'b bold', style: 'fill:none' });
    shapes.add('text', { x: SCALE + 18, y: 14, class: 'middle b' }, 'gate, in volts');
    // The cell: gate, wall, storage layer, thin wall, channel.
    shapes.add('rect', { x: LEFT + 20, y: 62, width: RIGHT - LEFT - 40, height: 40, rx: 6, class: 'b area' });
    shapes.add('text', { x: 227, y: 88, class: 'middle strong b' }, `gate ${say(gate)} V`);
    shapes.add('rect', { x: LEFT + 20, y: 102, width: RIGHT - LEFT - 40, height: 94, class: 'f area plain', style: 'fill-opacity:.16' });
    shapes.add('text', { x: 227, y: 119, class: 'middle' }, 'insulator');
    shapes.add('rect', { x: LEFT + 34, y: STORE[0], width: RIGHT - LEFT - 68, height: STORE[1] - STORE[0], rx: 6, class: 'a bold', style: 'fill:var(--card)' });
    shapes.add('path', { d: `M${LEFT} 196H${RIGHT}V262H${LEFT}Z`, class: 'f area' });
    shapes.add('path', { d: `M${LEFT + 6} 214H${RIGHT - 6}`, class: on ? 'd heavy' : 'f dashed' });
    if (on) for (const x of [150, 227, 304]) shapes.add('path', { d: `M${x + 8} 214l-11 -7v14Z`, class: 'd solid' });
    shapes.add('text', { x: 227, y: 243, class: `middle ${on ? 'strong d' : ''}` }, on ? 'a current flows' : 'no current');
    const n = Math.round(held);
    for (let k = 0; k < n; k++) electron(LEFT + 48 + (k % 10) * 16.6, STORE[0] + (k < 10 ? 11 : 25));
    if (moving) for (let k = 0; k < 4; k++) { const p = (clock_ * 1.3 + k / 4) % 1, y = gate > 0 ? 208 - p * 48 : 160 + p * 48; electron(150 + noise(k + Math.floor(clock_ * 1.3 + k / 4) * 7) * 154, y); }
    shapes.add('text', { x: 227, y: 288, class: 'middle', style: INK }, reading() ? `read: ${on ? 1 : 0}` : `it would conduct from ${round(opens(), 1)} V on`);
    shapes.add('text', { x: 227, y: 308, class: 'middle a' }, n ? `${n} electrons kept` : 'no electrons kept');
    shapes.add('circle', { cx: SCALE, cy: Y(gate), r: 14, class: 'b halo' });
    shapes.add('circle', { cx: SCALE, cy: Y(gate), r: 8, class: 'b grip' });
  }
  const electron = (x, y) => { shapes.add('circle', { cx: x, cy: y, r: 6, class: 'a solid plain' }); shapes.add('path', { d: `M${x - 3} ${y}h6`, style: 'stroke:var(--card);stroke-width:1.6' }); };
  const reading = () => gate >= READ[0] && gate <= READ[1];
  const motion = stage.motion((s) => {
    clock_ += s;
    const to = goal(), by = speed() * s;
    held = to > held ? Math.min(to, held + by) : Math.max(to, held - by);
    if (held >= MOST - 1) full = true;
    if (held === to) { motion.rest(); stage.update(); } else draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  function set(v) {
    gate = limit(Math.round(v), -20, 20);
    if (stage.calm) { held = goal(); if (held === MOST) full = true; } else if (speed()) motion.go(); else motion.rest();
  }
  stage.handle({ at: () => [SCALE, Y(gate)], to: (x, y) => set((156 - y) / 6.6), way: 'upright', axes: [{ label: 'Voltage of the gate', min: -20, max: 20, step: 1, get: () => gate, set, say: (v) => `${say(v)} V` }] });
  const at = () => reading() && !stage.held, go = (v, n, f) => () => { [gate, held, full] = [v, n, f]; motion.rest(); stage.update(); };
  const wait = (to) => async (film) => { await film.set(0, to); await film.wait(2.2); await film.set(0, 3); await film.wait(0.6); };
  return {
    checks: { one: () => at() && held <= 2, zero: () => at() && held >= 16, empty: () => at() && full && held <= 2 },
    solve: { one: go(3, 0, false), zero: go(3, MOST, true), empty: go(3, 0, true) },
    film: { zero: wait(20), empty: wait(-20) },
  };
});
