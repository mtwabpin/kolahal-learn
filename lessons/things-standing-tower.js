// A high tower that sways, and a heavy ball that hangs in its top. A finger pulls the top aside and lets go: the trace beside it is the whole swing.
visual('things-standing-tower', (stage) => {
  // The tower as one swinging mass: 6 s for a swing, 1.5% of critical damping. The ball has a fiftieth of that mass, and dampers that brake it.
  const W = TAU / 6, OWN = 0.015, SHARE = 0.02, BRAKE = 0.086, G = 9.81, END = 120, CALM = 0.1, STEP = 0.05;
  let ball = 0, rope = 5, pull = 0, size = 0, time = 0, before = null, dragged = false;
  let run = [], swings = [], rest = 0, mine = false;
  /** Both motions after the top was let go at [from] meters: the tower's and the ball's, each against the ground, worked out in small steps. */
  function swing(from, hangs, length) {
    const wb = Math.sqrt(G / length), tower = [from], free = [from];
    let [x, v, b, u] = [from, 0, from, 0];
    for (let t = 0; t < END; t += STEP) {
      for (let k = 0; k < 5; k++) {
        const h = STEP / 5, on = hangs ? wb * wb * (b - x) + 2 * BRAKE * wb * (u - v) : 0;
        v += (-W * W * x - 2 * OWN * W * v + SHARE * on) * h;
        u += (hangs ? -on : 0) * h;
        x += v * h;
        if (hangs) b += u * h; else b = x;
      }
      tower.push(x);
      free.push(b);
    }
    return [tower, free];
  }
  /** When the top stays within a tenth of a meter for good. END when it doesn't within the time shown. */
  const calmAfter = (list) => { let i = list.length - 1; while (i >= 0 && Math.abs(list[i]) < CALM) i--; return Math.min(END, (i + 1) * STEP); };
  function letGo() {
    // A small pull is none: the curve of the swing before comes back.
    if (Math.abs(pull) < 0.3) { pull = 0; [run, swings] = swing(size, ball, rope); rest = calmAfter(run); time = END; return; }
    [size, time, mine] = [pull, 0, true];
    [run, swings] = swing(size, ball, rope);
    rest = calmAfter(run);
    pull = 0;
    if (!ball) before = run;
    if (stage.calm) time = END; else motion.go();
  }

  const FOOT = 300, TOP = 40, X = 74, HANG = 62, PX = 30, M = 6;
  const svg = stage.svg(360, 316, 'A high tower that sways, with a room in its top where a ball can hang, and beside it the trace of the swing');
  svg.add('path', { d: `M4 ${FOOT}H146`, class: 'f bold' });
  const trace = { left: 176, right: 350, y: 150, high: 62 };
  const TX = (t) => trace.left + t / END * (trace.right - trace.left), TY = (v) => trace.y - v * trace.high;
  svg.add('path', { d: `M${trace.left} ${TY(0)}H${trace.right}`, class: 'axis' });
  svg.add('path', { d: `M${trace.left} ${TY(1)}V${TY(-1)}`, class: 'axis' });
  svg.add('rect', { x: trace.left, y: TY(CALM), width: trace.right - trace.left, height: TY(-CALM) - TY(CALM), class: 'd area plain' });
  for (const t of [30, 60, 90, 120]) { svg.add('path', { d: `M${TX(t)} ${TY(1)}V${TY(-1)}`, class: 'grid' }); svg.add('text', { x: TX(t) - (t === 120 ? 8 : 0), y: TY(-1) + 17, class: 'middle' }, `${t} s`); }
  svg.add('text', { x: trace.left + 6, y: TY(1) - 8 }, 'How far the top is out');
  for (const v of [1, -1]) svg.add('text', { x: trace.left - 5, y: TY(v) + 5, class: 'end' }, `${say(v)} m`);
  const old = svg.add('path', { class: 'f' }), now = svg.add('path', { class: 'a bold' }), dot = svg.add('circle', { r: 5, class: 'a dot' });
  const says = [0, 1].map((i) => svg.add('text', { x: trace.left + 6, y: 250 + i * 20, class: i ? '' : 'strong' }));
  const still = svg.add('path', { d: `M${X - 22} ${FOOT}V${TOP}H${X + 22}V${FOOT}`, class: 'f dashed' });
  const body = svg.add('path', { class: 'f area' }), floors = svg.add('path', { style: 'stroke:var(--muted);stroke-width:1;stroke-opacity:.6' });
  const room = svg.add('path', { class: 'f bold', style: 'fill:var(--card)' }), line = svg.add('path', { class: 'b bold' });
  const ballShape = svg.add('circle', { r: 11, class: 'b solid' }), ballHalo = svg.add('circle', { r: 17, class: 'b halo' });
  const grips = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];

  const out = () => (pull || (run.length && time < END ? run[Math.floor(time / STEP)] : 0)), loose = () => (pull || (run.length && time < END ? swings[Math.floor(time / STEP)] : 0));
  const path = (list) => { let d = ''; for (let i = 0; i < list.length; i += 8) d += `${i ? 'L' : 'M'}${round(TX(i * STEP), 1)} ${round(TY(list[i]), 1)}`; return d; };
  const drawn = [null, null];
  function draw() {
    if (dragged && !stage.held) { dragged = false; letGo(); }
    const x = out(), bend = (y) => X + x * PX * ((FOOT - y) / (FOOT - TOP)) ** 1.6, side = (s, w, from, to) => Array.from({ length: 13 }, (_, i) => { const y = from + (to - from) * i / 12; return `${round(bend(y) + s * w, 1)} ${round(y, 1)}`; });
    svg.set(body, { d: `M${side(-1, 22, FOOT, TOP).join('L')}L${side(1, 22, TOP, FOOT).join('L')}Z` });
    let d = '';
    for (let y = 186; y < FOOT; y += 9) d += `M${bend(y) - 17} ${y}H${bend(y) + 17}`;
    svg.set(floors, { d });
    svg.set(room, { d: `M${side(-1, 18, 176, HANG - 8).join('L')}L${side(1, 18, HANG - 8, 176).join('L')}Z` });
    svg.show(still, Math.abs(x) > 0.15);
    for (const e of [line, ballShape, ballHalo]) svg.show(e, !!ball);
    // The ball swings farther than the tower; its way in the room is drawn smaller, so that it stays in there.
    const hx = bend(HANG), len = rope * M, by = HANG + len, bx = bend(by) + limit((loose() - x) * 7, -7, 7);
    svg.set(line, { d: `M${hx - 5} ${HANG}L${bx - 2} ${by}M${hx + 5} ${HANG}L${bx + 2} ${by}` });
    for (const e of [ballShape, ballHalo]) svg.set(e, { cx: bx, cy: by });
    for (const e of grips) svg.set(e, { cx: bend(TOP), cy: TOP - 14 });
    // The curves are long: they are drawn again only when they are others.
    if (drawn[0] !== run) { drawn[0] = run; svg.set(now, { d: run.length ? path(run) : '' }); }
    const behind = ball ? before : null;
    if (drawn[1] !== behind) { drawn[1] = behind; svg.set(old, { d: behind ? path(behind) : '', style: 'stroke-opacity:.6' }); }
    svg.show(dot, run.length > 0 && time < END);
    if (run.length) svg.set(dot, { cx: TX(time), cy: TY(run[Math.floor(Math.min(time, END - 1) / STEP)]) });
    const gust = run.length > 0 && !mine && !ball, short = run.length > 0 && mine && Math.abs(size) < 0.7;
    svg.set(says[0], {}, !run.length ? (pull ? `${say(Math.abs(pull), 2)} m aside` : 'Pull at the top') : gust ? 'A gust pushed it' : rest >= END ? 'sways 2 minutes' : `calm after ${say(rest, 0)} s`);
    svg.set(says[1], {}, !run.length ? 'and let go' : gust ? 'half a meter' : short ? `pulled only ${say(Math.abs(size), 2)} m` : rest >= END ? 'and longer' : 'less than 10 cm');
  }
  // At the start a gust has pushed it, so that there is a swing to see before anybody pulls.
  size = 0.5;
  [run, swings] = swing(size, ball, rope);
  rest = calmAfter(run);
  if (stage.calm) time = END;
  const motion = stage.motion((s) => { time += s * 6; if (time >= END) { time = END; motion.rest(); } stage.update(); });
  stage.drawn(draw);
  stage.numbers(() => `The [a:tower] needs 6 s to and fro | ${ball ? `The [b:ball] ≈ ${say(TAU * Math.sqrt(rope / G), 1)} s, on ${say(rope, 1)} m of rope` : 'No ball in it'}`);
  const lean = (v) => { motion.rest(); pull = limit(snap(v, 0.05), -1, 1); run = []; time = 0; };
  stage.handle({
    at: () => [X + out() * PX, TOP - 14], way: 'sideways', to: (x) => { lean((x - X) / PX); dragged = true; },
    axes: [{ label: 'How far the top is pulled aside', min: -1, max: 1, step: 0.1, get: () => pull, set: lean, say: (v) => `${say(v, 1)} meters` }],
  });
  /** Another rope, or the ball in or out: the same swing again, so that the trace follows the finger. */
  const change = (act) => { act(); const from = size || pull; if (from && run.length) { motion.rest(); [run, swings] = swing(from, ball, rope); rest = calmAfter(run); time = END; } };
  const length = (v) => change(() => { rope = limit(snap(v, 0.5), 4, 17); });
  const hang = stage.handle({
    at: () => [X + out() * PX * 0.7, HANG + rope * M], way: 'upright', to: (x, y) => length((y - HANG) / M),
    axes: [{ label: 'Length of the rope', min: 4, max: 17, step: 0.5, get: () => rope, set: length, say: (v) => `${say(v, 1)} meters` }],
  });
  stage.choice({ label: 'The ball', options: ['No ball', 'Ball hangs in the top'], get: () => ball, set: (v) => change(() => { ball = v; }) });
  const release = stage.buttons([['Let go', letGo]]);
  const look = () => { hang.show(!!ball); release.show(Math.abs(pull) >= 0.3 && !stage.held); };
  stage.again.push(look);
  look();
  const put = (b, r) => () => { ball = b; rope = r; pull = 1; letGo(); motion.rest(); time = END; stage.update(); };
  return {
    checks: {
      alone: () => !ball && run.length > 0 && Math.abs(size) >= 0.7,
      tuned: () => !!ball && run.length > 0 && Math.abs(size) >= 0.7 && rest <= 36,
      wrong: () => !!ball && run.length > 0 && Math.abs(size) >= 0.7 && rest >= 75,
    },
    solve: { alone: put(0, 5), wrong: put(1, 5), tuned: put(1, 9) },
    film: {
      alone: async (f) => { await f.set(0, 0.9); await f.press('Let go', 2.5); },
      tuned: async (f) => { await f.set(2, 1); await f.set(1, 9); },
      wrong: async (f) => { await f.set(2, 1); },
    },
  };
});
