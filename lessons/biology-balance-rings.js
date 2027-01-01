// One of the three rings of the inner ear, seen from above, in a head that sits on a turning stool. The liquid in the ring stays behind when the head begins to
// turn, and pushes a soft flap over. In a steady turn it catches up, and when the head stops it runs on. The curve below compares the turning with what is felt.
visual('biology-balance-rings', (stage) => {
  // FADE is how many seconds it takes until a push on the flap has fallen to about a third. Time runs twice as fast as on a clock.
  const W = 360, H = 316, CX = 112, CY = 106, OUT = 76, IN = 52, FADE = 6, FAST = 2, SPAN = 40;
  let speed = 0, felt = 0, angle = 0, time = 0, steady = 0;
  const past = [[0, 0, 0]];

  // ---- The rule ----

  /** A change of speed bends the flap at once, and the flap slowly pulls the liquid along until it is straight again. */
  function run(seconds) {
    for (let left = seconds; left > 1e-9;) {
      const dt = Math.min(0.05, left);
      felt *= Math.exp(-dt / FADE);
      angle = (angle + speed * dt) % 360;
      time += dt;
      steady += dt;
      left -= dt;
      if (time - past.at(-1)[0] >= 0.2) past.push([time, speed, felt]);
    }
    while (past.length > 2 && past[1][0] < time - SPAN) past.shift();
  }
  function set(v) { if (v === speed) return; past.push([time, speed, felt]); felt += v - speed; speed = v; steady = 0; past.push([time, speed, felt]); }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A head from above with a ring full of liquid in it, a flap in the ring, and a curve of the turning and of what is felt');
  const head = svg.group();
  head.add('path', { d: 'M-12 -90Q0 -112 12 -90Z', style: 'fill:var(--tile);stroke:var(--text);stroke-width:2' });
  head.add('circle', { r: 91, style: 'fill:var(--tile);stroke:var(--text);stroke-width:2' });
  const MID = (OUT + IN) / 2, WIDE = OUT - IN;
  head.add('circle', { r: MID, style: `stroke:var(--info);stroke-opacity:.28;stroke-width:${WIDE}` });
  head.add('circle', { r: OUT, class: 'f bold' });
  head.add('circle', { r: IN, class: 'f bold' });
  const drops = head.add('path', { class: 'a', style: 'stroke-width:4' });
  // The flap sits at the back of the ring, on a little hill with hairs.
  head.add('path', { d: `M-12 ${OUT}Q0 ${OUT - 9} 12 ${OUT}Z`, class: 'b solid' });
  const flap = head.add('path', { class: 'b', style: 'stroke-width:8;stroke-opacity:.8' });
  const seats = Array.from({ length: 22 }, (_, k) => ({ a: k / 22 * 360, r: MID + [-6, 0, 6][k * 7 % 3] }));
  // At the right: all three rings, small, and which one this is.
  const tiny = svg.group({ transform: 'translate(292 48)' });
  tiny.add('ellipse', { cx: 0, cy: 13, rx: 25, ry: 8, class: 'a heavy' });
  tiny.add('ellipse', { cx: -13, cy: -8, rx: 9, ry: 23, transform: 'rotate(28 -13 -8)', class: 'f bold' });
  tiny.add('ellipse', { cx: 13, cy: -8, rx: 9, ry: 23, transform: 'rotate(-28 13 -8)', class: 'f bold' });
  svg.add('text', { x: 292, y: 92, class: 'middle' }, 'this is the');
  svg.add('text', { x: 292, y: 108, class: 'a middle' }, 'level ring');
  const turnsText = svg.add('text', { x: 292, y: 146, class: 'd strong middle' }), feelsText = svg.add('text', { x: 292, y: 168, class: 'c strong middle' });
  const L = 34, T = 222, B = 296, X = (t) => W - 14 - (time - t) / SPAN * (W - 14 - L), Y = (v) => (T + B) / 2 - v / 90 * (B - T) / 2;
  svg.add('path', { d: `M${L} ${Y(0)}H${W - 14}`, class: 'axis' });
  for (const v of [90, -90]) svg.add('path', { d: `M${L} ${Y(v)}H${W - 14}`, class: 'grid' });
  for (const v of [90, 0, -90]) svg.add('text', { x: L - 6, y: Y(v) + 5, class: 'end' }, say(v));
  svg.add('text', { x: L + 2, y: T - 7 }, 'degrees in a second');
  const real = svg.add('path', { class: 'd bold dashed' }), feel = svg.add('path', { class: 'c bold' });
  svg.add('text', { x: L, y: B + 17 }, `${SPAN} s ago`);
  svg.add('text', { x: W - 14, y: B + 17, class: 'end' }, 'now');

  function draw() {
    svg.set(head.root, { transform: `translate(${CX} ${CY}) rotate(${round(angle, 1)})` });
    // The liquid lags by much less than this in a real ear. Here it is made large enough to see.
    const lag = felt * 0.42, rad = (a) => a / 360 * TAU;
    svg.set(drops, { d: seats.map(({ a, r }) => { const q = a - lag; return `M${round(r * Math.sin(rad(q)), 1)} ${round(-r * Math.cos(rad(q)), 1)}h.01`; }).join('') });
    const bend = limit(felt * 0.2, -18, 18); // behind the turning: to the right at the back of the ring, as it turns to the right
    svg.set(flap, { d: `M0 ${OUT - 5}Q${round(bend, 1)} ${MID} 0 ${IN + 4}` });
    svg.set(turnsText, {}, speed ? `turns ${speed}°/s` : 'stands still');
    const f = Math.round(felt);
    svg.set(feelsText, {}, Math.abs(f) < 5 ? 'feels still' : f > 0 ? `feels ${f}°/s` : `feels ${-f}°/s back`);
    const show = past.filter((p) => p[0] >= time - SPAN), path = (i) => [...show, [time, speed, felt]].map((p, k) => `${k ? 'L' : 'M'}${round(X(p[0]), 1)} ${round(Y(limit(p[i], -95, 95)), 1)}`).join('');
    svg.set(real, { d: path(1) });
    svg.set(feel, { d: path(2) });
  }
  stage.drawn(draw);
  stage.slider({ label: 'The stool turns', color: 'd', min: 0, max: 90, step: 10, get: () => speed, set, say: (v) => (v ? `${v}° in a second` : 'not at all') });
  // With the animations off time stands still, and a button lets it pass.
  if (stage.calm) stage.buttons([['Let 5 seconds pass', () => run(5)]]);
  let since = 0;
  stage.motion((s) => { run(s * FAST); draw(); since += s; if (since > 0.25) { since = 0; stage.update(); } }, { held: false });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { turn: () => speed >= 60 && felt >= 30, fade: () => speed >= 40 && steady > 5 && Math.abs(felt) < 5, stop: () => speed === 0 && felt <= -20 },
    solve: {
      turn: go(() => { set(70); run(1); }), fade: go(() => { set(Math.max(speed, 70)); run(20); }),
      stop: go(() => { if (speed < 40 || felt > 20) { set(70); run(20); } set(0); run(1); }),
    },
    film: { turn: async (f) => { await f.set(0, 70); await f.wait(0.6); }, fade: async (f) => { await f.wait(8.5); }, stop: async (f) => { await f.set(0, 0); await f.wait(2); } },
  };
});
