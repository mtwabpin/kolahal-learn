// Four pipes with wood, water, air and nothing in them, and a bell at the end of each. A finger pushes a board, and the push runs through the pieces at the speed of sound in each.
visual('primary-sound-pipes', (stage) => {
  const W = 360, H = 316, FROM = 62, TO = 286, BELL = 327, TALL = 46, EACH = 77, MOST = 26, KEEP = 3.2, BACK = 10;
  // Meters in a second, about. Here 90 units a second stand for the 340 of air.
  const SPEED = { wood: 4000, water: 1500, air: 340 }, PACE = 90 / 340;
  const lanes = [{ name: 'wood', color: 'b', many: 26 }, { name: 'water', color: 'a', many: 20 }, { name: 'air', color: 'd', many: 12 }, { name: 'air', color: 'd', many: 12, empty: true }];
  // seen: where the board was, [time, place], the last one first. The air of the last pipe is a part of the full amount.
  let board = 0, aim = 0, t = 0, seen = [[0, 0]], fill = 0, turned = 0, heading = 0, edge = 0, own = false;
  const full = (i) => (lanes[i].empty ? fill : 1);
  const late = (x, i) => (x - FROM) / (SPEED[lanes[i].name] * PACE);
  /** Where the board was [ago] seconds ago. */
  function was(ago) {
    const then = t - ago;
    for (let k = 0; k < seen.length - 1; k++) { const [a, x] = seen[k], [b, y] = seen[k + 1]; if (then >= b) return a === b ? x : y + (x - y) * (Math.min(then, a) - b) / (a - b); }
    return seen.at(-1)[1];
  }
  const quick = (ago) => Math.abs(was(ago) - was(ago + 0.06)) / 0.06;

  const svg = stage.svg(W, H, 'Four pipes one over the other. The pieces in them are wood, water and air, and the last pipe is empty. On the left a board touches all of them, on the right hangs a bell for each');
  const TOP = (i) => 20 + i * EACH;
  lanes.forEach((lane, i) => {
    lane.label = svg.add('text', { x: FROM + 10, y: TOP(i) - 5, class: `strong ${lane.empty ? 'f' : lane.color}` });
    svg.add('path', { d: `M${FROM} ${TOP(i)}H${TO + 4}M${FROM} ${TOP(i) + TALL}H${TO + 4}`, class: 'f bold' });
    const wide = (TO - FROM) / lane.many;
    lane.pieces = [0, 1, 2].flatMap((row) => Array.from({ length: lane.many }, (_, k) => {
      // Wood in rows, water close together but without rows, air far apart.
      const mix = (n) => ((row * 31 + k * 17 + n * 7) * 0.618) % 1 - 0.5, loose = { wood: 0, water: 0.45, air: 0.8 }[lane.name];
      const x = FROM + (k + 0.5 + (lane.name === 'wood' ? 0 : row / 3 - 0.33) + loose * mix(1) * 0.6) * wide, y = TOP(i) + 10 + row * 13 + loose * mix(2) * 9;
      return { x: limit(x, FROM + 5, TO - 5), y, e: svg.add('circle', { cy: y, r: lane.name === 'wood' ? 4 : 3.4, class: 'plain' }), on: null };
    }));
    const bell = svg.group();
    bell.add('path', { d: 'M-15 12Q-10 8 -10 -2Q-9 -14 0 -14Q9 -14 10 -2Q10 8 15 12Z' });
    bell.add('circle', { cy: 16, r: 3.5 });
    lane.waves = svg.add('path', { d: `M${BELL - 20} ${TOP(i) + 8}q-5 13 0 26M${BELL + 20} ${TOP(i) + 8}q5 13 0 26`, class: 'e bold' });
    Object.assign(lane, { bell, ring: 0, heard: -1 });
  });
  const plank = svg.add('rect', { y: 12, width: 12, height: H - 24, rx: 4, class: 'e solid plain' }), halo = svg.add('circle', { cy: H / 2, r: 18, class: 'e halo' }), hint = svg.add('path', { class: 'bold', style: 'stroke:var(--card)' });
  const rod = svg.add('path', { class: 'e heavy' });
  const X = () => 28 + board;
  function draw() {
    svg.set(plank, { x: X() - 6 });
    svg.set(halo, { cx: X() });
    svg.set(rod, { d: lanes.map((_, i) => `M${X() + 6} ${TOP(i) + TALL / 2}H${FROM - 4 + board * 0.35}`).join('') });
    svg.set(hint, { d: `M${X() - 2} ${H / 2 - 5}l5 5l-5 5` });
    lanes.forEach((lane, i) => {
      lane.pieces.forEach((p, k) => {
        // Every third piece, and so on, as the pipe is filled.
        const on = (k * 0.618) % 1 < full(i) - 1e-6, ago = late(p.x, i), hot = on && !stage.calm && quick(ago) > 12;
        svg.show(p.e, on);
        svg.set(p.e, { cx: p.x + was(ago) * 0.3 });
        if (p.on !== hot) { p.on = hot; p.e.setAttribute('class', `${hot ? 'e' : lane.color} solid plain`); p.e.style.fillOpacity = hot ? 1 : 0.6; }
      });
      svg.set(lane.label, {}, lane.empty ? (fill === 0 ? 'nothing' : fill < 1 ? 'a little air' : 'air') : lane.name);
      const on = lane.ring > 0.05;
      for (const e of lane.bell.root.children) svg.set(e, { class: on ? 'b solid plain' : 'f bold' });
      svg.set(lane.bell.root, { transform: `translate(${BELL} ${TOP(i) + 21}) rotate(${on && !stage.calm ? round(20 * lane.ring * Math.sin(t * 26)) : 0} 0 -14)` });
      svg.show(lane.waves, on);
      svg.set(lane.waves, { style: `stroke-opacity:${round(limit(lane.ring, 0, 1))}` });
    });
  }
  /** A push begins: what was heard before doesn't count. */
  function begins() { edge = t; for (const lane of lanes) lane.heard = -1; }
  function step(s) {
    t += s;
    // Let go, it slides back so slowly that no bell rings.
    if (!stage.held) aim = Math.max(0, aim - BACK * s);
    // The board follows the finger, and no faster than sound runs in the air.
    const by = limit((aim - board) * 14, -70, 70) * s, way = Math.abs(by) < 1.3 * BACK * s ? 0 : Math.sign(by);
    // After a rest, the next push is a first one again.
    if (!way && t - (seen.turn ?? -9) > 1.4) heading = 0;
    if (way && way !== heading) { if (way > 0) begins(); turned = t - (seen.turn ?? -9) < 1.4 ? turned + 1 : 1; seen.turn = t; heading = way; }
    board += by;
    const turn = seen.turn;
    seen = [[t, board], ...seen.filter(([at]) => at > t - KEEP - 0.2)];
    seen.turn = turn;
    lanes.forEach((lane, i) => {
      const hit = full(i) > 0 && quick(late(TO, i)) > 13;
      if (hit) { lane.ring = Math.max(lane.ring, Math.sqrt(full(i))); if (t - edge >= late(TO, i) - 0.02) lane.heard = t; }
      lane.ring = Math.max(0, lane.ring - s * 0.9);
    });
  }
  const resting = () => (stage.held || aim === 0) && Math.abs(aim - board) < 0.05 && seen.every(([, x]) => Math.abs(x - board) < 0.3) && lanes.every((l) => !l.ring);
  const motion = stage.motion((s) => { step(s); if (resting()) motion.rest(); stage.update(); }, { go: false, held: false });
  stage.drawn(draw);
  const calm = () => { begins(); lanes.forEach((lane, i) => { lane.ring = full(i); lane.heard = full(i) ? t : -1; }); };
  const push = (x) => { aim = limit(x, 0, MOST); own = true; if (stage.calm) { if (aim > board + 3) { calm(); turned++; } board = aim; seen = [[t, board]]; } else motion.go(); };
  stage.handle({
    at: () => [28 + aim, H / 2], way: 'sideways', to: (x) => push(x - 28),
    axes: [{ label: 'Board', min: 0, max: MOST, step: 13, get: () => aim, set: push, say: (n) => (n ? 'pushed in' : 'pulled back') }],
  });
  stage.again.push(() => {
    if (stage.held || aim === 0) return;
    if (!stage.calm) { if (!motion.on) motion.go(); } else { [aim, board] = [0, 0]; seen = [[t, 0]]; draw(); }
  });
  stage.slider({ label: 'Air in the last pipe', color: 'd', min: 0, max: 4, get: () => fill * 4, set: (n) => { fill = n / 4; if (!n) lanes[3].ring = 0; }, say: (n) => ['none', 'a little', 'half full', 'nearly full', 'full'][n] });
  /** A push as it is some time later, with everything that has rung. */
  const run = (moves, seconds) => { for (const x of moves) { push(x); if (!stage.calm) for (let k = 0; k < 12; k++) step(1 / 40); } if (!stage.calm) for (let k = 0; k < seconds * 40; k++) step(1 / 40); stage.update(); };
  return {
    checks: { push: () => own && lanes[2].heard >= 0, shake: () => turned >= 5 && lanes[2].ring > 0, last: () => fill > 0 && lanes[3].heard >= 0 },
    solve: { push: () => run([0, MOST], 2.6), shake: () => { turned = 0; run([0, MOST, 0, MOST, 0, MOST, 0], 0.9); if (stage.calm) { turned = 5; lanes[2].ring = 1; } stage.update(); }, last: () => { fill = 1; run([0, MOST], 2.6); } },
    film: {
      push: async (film) => { await film.move([28, H / 2], [28 + MOST, H / 2], 0.5); await film.wait(2.9); },
      shake: async (film) => { for (const x of [0, MOST, 0, MOST, 0]) await film.move([28 + aim, H / 2], [28 + x, H / 2], 0.25); await film.wait(1.6); },
      last: async (film) => { await film.set(1, 4); await film.wait(Math.max(0, aim / BACK - 0.5)); await film.move([28 + aim, H / 2], [28 + MOST, H / 2], 0.5); await film.wait(2.8); },
    },
  };
});
