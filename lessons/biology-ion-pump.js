// The pump in the membrane: a finger moves it up and down. On the way up it takes three sodium ions out and uses an ATP, on the way
// down it brings two potassium ions in. They leak back. And a door lets sodium in only together with a sugar.
visual('biology-ion-pump', (stage) => {
  const W = 360, H = 322, WALL = [138, 176], PX = 112, UP = 104, DOWN = 210, DOOR = 268, NA = 24, K = 20, SUGAR = 10, HALF = SUGAR / 2;
  // How many are inside, where the pump is (0 is down), and what it holds.
  let na = NA / 2, k = K / 2, sugar = HALF, at = 0, holds = 'na', atp = 0, turns = 0, door = 0, since = 0;

  // ---- What moves ----

  const canPump = () => na >= 3;
  function move(to) {
    // With nothing to take along it stays down.
    if (holds === 'na' && !canPump()) to = Math.min(to, 0.12);
    at = limit(to, 0, 1);
    if (at > 0.92 && holds === 'na') { na -= 3; atp++; holds = k + 2 <= K ? 'k' : 'none'; }
    if (at < 0.08 && holds !== 'na') { if (holds === 'k') k += 2; holds = 'na'; turns++; }
  }
  const steep = () => NA - na > na + 2;
  /** One leaks back, or comes in through the door, and gives whether anything did. */
  function flow() {
    let any = false;
    if (door && steep() && sugar < SUGAR) { na++; sugar++; any = true; } else if (!door && NA - na > na + 1) { na++; any = true; if (k > K - k + 1 && na % 3) k--; }
    return any;
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A membrane with a pump and a door, sodium and potassium ions and sugar on both sides');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const [t, b] = WALL;
  svg.add('rect', { x: 2, y: 2, width: 356, height: t - 2, rx: 12, class: 'a plain', style: mix(7) });
  svg.add('rect', { x: 2, y: b, width: 356, height: H - b - 2, rx: 12, class: 'd plain', style: mix(14) });
  // Two rows of heads, with tails between them.
  let tails = '';
  for (let x = 8; x < 358; x += 11) {
    if (Math.abs(x - PX) < 40 || Math.abs(x - DOOR) < 27) continue;
    tails += `M${x - 2} ${t + 5}v12M${x + 2} ${t + 5}v12M${x - 2} ${b - 5}v-12M${x + 2} ${b - 5}v-12`;
    for (const y of [t + 2, b - 2]) svg.add('circle', { cx: x, cy: y, r: 4.6, class: 'f', style: mix(45) });
  }
  svg.add('path', { d: tails, class: 'f', style: 'stroke-opacity:.6' });
  svg.add('text', { x: 10, y: 18 }, 'outside');
  svg.add('text', { x: 10, y: H - 10 }, 'inside the cell');
  const ions = svg.group();
  const pump = [svg.add('path', { class: 'e', style: `${mix(32)};stroke-width:2` }), svg.add('path', { class: 'e', style: `${mix(32)};stroke-width:2` })], cargo = svg.group();
  const gate = [svg.add('path', { class: 'd', style: `${mix(50)};stroke-width:2` }), svg.add('path', { class: 'd', style: `${mix(50)};stroke-width:2` })];
  svg.add('path', { d: `M${PX + 58} ${UP}V${DOWN}`, class: 'e dashed' });
  const halo = svg.add('circle', { cx: PX + 58, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: PX + 58, r: 8, class: 'e grip' });
  const spark = svg.add('text', { x: PX, y: b + 34, class: 'c strong middle' }, 'ATP');
  const NAME = { na: ['b', 'Na'], k: ['a', 'K'] };
  /** Sodium is a circle, potassium a square, and sugar a ring of six. */
  function ion(into, kind, x, y) {
    if (kind === 'sugar') { into.add('path', { d: `M${x + 7} ${y}l-3.5 6h-7l-3.5 -6l3.5 -6h7Z`, class: 'd solid', style: 'stroke:var(--card);stroke-width:1' }); return; }
    if (kind === 'na') into.add('circle', { cx: x, cy: y, r: 6, class: 'b solid', style: 'stroke:var(--card);stroke-width:1' });
    else into.add('rect', { x: x - 6, y: y - 6, width: 12, height: 12, rx: 2, class: 'a solid', style: 'stroke:var(--card);stroke-width:1' });
  }
  // Places for the ions, on a grid with a little disorder, that keep clear of the pump and of the words.
  const jitter = (i, m) => ((i * m) % 1 - 0.5) * 7;
  const spots = (y0, rows, skip) => Array.from({ length: rows * 17 }, (_, i) => [20 + (i % 17) * 20 + (Math.floor(i / 17) % 2) * 6 + jitter(i, 0.618), y0 + Math.floor(i / 17) * 18.5 + jitter(i, 0.377)]).filter(([x, y]) => !skip(x, y) && x < 350);
  const mixed = (list) => list.map((p, i) => [(i * 0.7549 + 0.3) % 1, p]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const inPump = (x, y) => Math.abs(x - PX) < 48 && y > 84 && y < 230 || Math.abs(x - PX - 58) < 20 && y > 82 && y < 232 || Math.abs(x - DOOR) < 26 && y > 118 && y < 196;
  const above = mixed(spots(34, 5, inPump)), below = mixed(spots(196, 6, (x, y) => inPump(x, y) || y > 296 && x < 110));

  function draw() {
    ions.clear();
    const inNa = na - (holds === 'na' && canPump() ? 3 : 0), outK = K - k - (holds === 'k' ? 2 : 0), outNa = NA - na;
    // Each kind keeps its own places, so that only what moves is seen to move.
    const put = (list, kinds) => { let i = 0; for (const [kind, n, most] of kinds) { for (let j = 0; j < n; j++) if (list[i + j]) ion(ions, kind, ...list[i + j]); i += most; } };
    put(above, [['na', outNa, NA], ['k', outK, K], ['sugar', SUGAR - sugar, SUGAR]]);
    put(below, [['na', inNa, NA], ['k', k, K], ['sugar', sugar, SUGAR]]);
    // The pump: two halves that lean apart at the bottom when it is down, and at the top when it is up.
    const lean = 15 * (at * 2 - 1), l = t - 16, m = b + 16;
    [-1, 1].forEach((s, i) => { const u = PX + s * (13 + Math.max(0, lean)), v = PX + s * (13 + Math.max(0, -lean)), mid = PX + s * 17, o = PX + s * 37; svg.set(pump[i], { d: `M${u - (lean < 0 ? s * 11 : 0)} ${l}Q${mid} ${(l + m) / 2} ${v - (lean > 0 ? s * 11 : 0)} ${m}H${o}Q${o + s * 7} ${(l + m) / 2} ${o} ${l}Z` }); });
    cargo.clear();
    const y = b + 2 - at * (b - t + 4);
    if (holds === 'na' && canPump()) for (const [i, j] of [[-7, 5], [7, 5], [0, -7]]) ion(cargo, 'na', PX + i, y + j);
    if (holds === 'k') for (const j of [-7, 7]) ion(cargo, 'k', PX, y + j);
    svg.show(spark, holds === 'na' && at > 0.1 && at < 0.92);
    [-1, 1].forEach((s, i) => svg.set(gate[i], { d: `M${DOOR + s * (door ? 10 : 1)} ${t - 7}H${DOOR + s * 24}V${b + 7}H${DOOR + s * (door ? 10 : 1)}Z` }));
    for (const e of [halo, grip]) svg.set(e, { cy: DOWN - at * (DOWN - UP) });
  }
  stage.drawn(draw);
  const line = (kind) => `[${NAME[kind][0]}:${kind === 'na' ? 'sodium' : 'potassium'}]`;
  stage.numbers(() => `inside: ${line('na')} **${na}** of ${NA} | ${line('k')} **${k}** of ${K} | [d:sugar] **${sugar}** of ${SUGAR} | [c:ATP] used: **${atp}**`);
  const motion = stage.motion((s) => {
    since += s;
    if (since < (door ? 0.45 : 4)) return;
    since = 0;
    if (!flow()) motion.rest();
    stage.update();
  }, { go: false });
  const pull = (y) => { move((DOWN - y) / (DOWN - UP)); if (!stage.calm && !motion.on) { since = 0; motion.go(); } };
  stage.handle({ at: () => [PX + 58, DOWN - at * (DOWN - UP)], way: 'upright', to: (x, y) => pull(y), axes: [{ label: 'The pump, up and down', min: 0, max: 1, step: 0.1, get: () => at, set: (v) => pull(DOWN - v * (DOWN - UP)), say: (v) => (v > 0.9 ? 'up' : v < 0.1 ? 'down' : 'on its way') }] });
  const setDoor = (i) => {
    door = i;
    since = 0;
    // The cell uses up the sugar it got, so the door can be tried again.
    if (!i) sugar = HALF;
    if (stage.calm) { if (i) while (flow()); } else motion.go();
  };
  stage.choice({ label: 'The door for sugar', options: ['Door shut', 'Door open'], get: () => door, set: setDoor });
  const cycles = (n) => { for (let i = 0; i < n && (canPump() || holds !== 'na'); i++) { move(1); move(0); } };
  return {
    checks: { cycle: () => turns >= 1, steep: () => na <= 3 && at < 0.08, sugar: () => door === 1 && sugar >= HALF + 3 },
    solve: {
      cycle: () => { cycles(1); stage.update(); },
      steep: () => { setDoor(0); cycles(8); stage.update(); },
      sugar: () => { setDoor(0); cycles(8); door = 1; while (flow()); motion.rest(); stage.update(); },
    },
    film: {
      cycle: async (film) => { await film.set(0, 1); await film.set(0, 0); },
      steep: async (film) => { for (let i = 0; i < 2; i++) { await film.set(0, 1); await film.set(0, 0); } },
      sugar: async (film) => { await film.set(1, 1); await film.wait(2.5); },
    },
  };
});
