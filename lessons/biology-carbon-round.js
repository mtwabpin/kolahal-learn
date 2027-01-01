// Carbon goes round: a finger takes one atom of carbon from place to place, and the time it typically stays in each is added up.
// Around by a plant it takes years, around by the rock a hundred million. Coal and a chimney are the short way back.
visual('biology-carbon-round', (stage) => {
  const W = 360, H = 326;
  // Each place: where it is, how many years an atom typically stays there, how much carbon is in it, and where it can go from there.
  const PLACES = {
    air: { p: [180, 42], stay: 5, name: 'air', holds: '900 billion t', to: ['plants', 'sea'] },
    plants: { p: [52, 122], stay: 10, name: 'plants', holds: '450 to 650 billion t', to: ['air', 'soil'] },
    soil: { p: [52, 200], stay: 30, name: 'soil', holds: '1500 to 2400 billion t', to: ['air', 'coal'] },
    coal: { p: [52, 284], stay: 3e8, name: 'coal', holds: 'hundreds of billions of t', to: ['chimney'] },
    chimney: { p: [130, 140], stay: 0, name: 'chimney', holds: '', to: ['air'] },
    volcano: { p: [206, 140], stay: 0, name: 'volcano', holds: '', to: ['air'] },
    sea: { p: [306, 184], stay: 10, name: 'sea, near the top', holds: 'about 38 000 billion t in all of the sea', to: ['air', 'deep'] },
    deep: { p: [306, 236], stay: 400, name: 'deep sea', holds: 'about 38 000 billion t in all of the sea', to: ['sea', 'rock'] },
    rock: { p: [206, 284], stay: 1e8, name: 'limestone', holds: 'far more than all the rest', to: ['volcano'] },
  };
  let where = 'air', start = 0, years = 0, way = ['air'], finger = null, led = false;

  function hop(to) {
    years += PLACES[where].stay;
    where = to;
    way.push(to);
  }
  /** Years in words, as rough as they are known. */
  function long(n) {
    if (n >= 1e6) return `${Math.round(n / 1e6)} million years`;
    if (n >= 1000) return `${say(Math.round(n / 100) * 100, 0)} years`;
    return `${n} years`;
  }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Land, sea, air and rock with arrows between them: the ways that an atom of carbon can go');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('path', { d: 'M0 158H96L112 164H176L190 158H222L240 172L262 236H360V326H0Z', class: 'f plain', style: mix(16) });
  svg.add('path', { d: 'M0 158H96L104 166V232H0Z', class: 'b plain', style: mix(22) });
  svg.add('path', { d: 'M236 164Q247 158 258 164T280 164T302 164T324 164T346 164T360 162V262H258Z', class: 'a plain', style: mix(18) });
  svg.add('path', { d: 'M236 164Q247 158 258 164T280 164T302 164T324 164T346 164T360 162', class: 'a' });
  svg.add('path', { d: 'M10 262H112V306H10Z', class: 'f plain', style: mix(38) });
  // A tree, a chimney and a volcano.
  svg.add('path', { d: 'M22 158V128', class: 'b', style: 'stroke-width:4' });
  svg.add('path', { d: 'M22 88C36 88 38 104 34 110C42 118 36 132 22 132C8 132 2 118 10 110C6 104 8 88 22 88Z', class: 'd', style: mix(40) });
  svg.add('path', { d: 'M121 164L124 126H136L139 164Z', class: 'f', style: mix(40) });
  svg.add('path', { d: 'M168 166L196 124H216L246 172', class: 'c', style: mix(22) });
  svg.add('path', { d: 'M206 124V262', class: 'c', style: 'stroke-width:5;stroke-opacity:.35' });
  // The ways.
  const edges = [];
  for (const [from, { p, to }] of Object.entries(PLACES)) for (const t of to) {
    const q = PLACES[t].p, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    // Two ways between the same places lie side by side.
    const side = PLACES[t].to.includes(from) ? 6 : 0, line = svg.arrow('f');
    const at = (d) => [p[0] + u[0] * d - u[1] * side, p[1] + u[1] * d + u[0] * side];
    edges.push({ from, to: t, line, ends: [...at(17), ...at(l - 17)] });
  }
  const dots = Object.entries(PLACES).map(([key, { p }]) => [key, svg.add('circle', { cx: p[0], cy: p[1], r: 11, class: 'f' })]);
  const word = (x, y, text, c = '') => svg.add('text', { x, y, class: c, style: 'fill:var(--text)' }, text);
  word(180, 18, 'air', 'middle');
  word(4, 80, 'plants');
  word(34, 204, 'soil', 'end');
  word(70, 288, 'coal');
  word(130, 184, 'chimney', 'middle');
  word(214, 186, 'volcano');
  word(352, 188, 'sea', 'end');
  word(286, 240, 'deep sea', 'end');
  word(224, 289, 'limestone');
  const pull = svg.add('path', { class: 'e', style: 'stroke-width:4' });
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 11, class: 'e grip' }), letter = svg.add('text', { class: 'middle on' }, 'C');

  function draw() {
    const next = PLACES[where].to;
    for (const { from, to, line, ends } of edges) {
      const gone = way.some((w, i) => w === from && way[i + 1] === to), can = from === where;
      const c = gone ? 'e bold' : can ? 'd bold' : 'f';
      for (const e of [line.line, line.head]) svg.set(e, { class: e === line.head ? `${c} solid` : c, style: `stroke-opacity:${gone || can ? 1 : 0.55}` });
      line.to(...ends, 9);
    }
    for (const [key, e] of dots) svg.set(e, { class: next.includes(key) ? 'd' : 'f', style: `fill:var(--card);stroke-width:${next.includes(key) ? 3 : 1.5}` });
    const [x, y] = finger ?? PLACES[where].p, [px, py] = PLACES[where].p;
    svg.set(pull, { d: finger ? `M${px} ${py}L${round(x, 1)} ${round(y, 1)}` : '' });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(letter, { x, y: y + 4.5 });
  }
  stage.drawn(draw);
  stage.numbers(() => `On its way: **${years ? `about ${long(years)}` : '0 years'}** | ${PLACES[where].name}${PLACES[where].stay ? `: stays ${long(PLACES[where].stay)}` : ''}`);
  stage.numbers(() => (PLACES[where].holds ? `Carbon in here: **${PLACES[where].holds}**` : 'On the way up into the air'));

  function take(x, y) {
    finger = [limit(x, 12, 348), limit(y, 14, 312)];
    const to = PLACES[where].to.find((k) => Math.hypot(PLACES[k].p[0] - finger[0], PLACES[k].p[1] - finger[1]) < 22);
    if (to) hop(to);
  }
  // A finger that lets go between two places: the atom stays in the last one.
  stage.again.unshift(() => { if (finger && !stage.held && !led) { finger = null; draw(); } });
  stage.handle({
    at: () => finger ?? PLACES[where].p, to: take,
    axes: [{ label: 'The atom, to the next place', min: 0, max: 2, step: 1, get: () => 0, set: (v) => { const to = PLACES[where].to[v - 1]; if (to) hop(to); }, say: () => `in: ${PLACES[where].name}. Next: ${PLACES[where].to.map((k, i) => `${i + 1} ${PLACES[k].name}`).join(', ')}` }],
  });
  const begin = (v) => { [start, where, years, finger] = [v, v ? 'coal' : 'air', 0, null]; way = [where]; };
  stage.choice({ label: 'Where the atom starts', options: ['Start in the air', 'Start in coal'], get: () => start, set: begin });
  stage.buttons([['Start again', () => begin(start)]]);
  const walk = (v, ...list) => () => { begin(v); list.forEach(hop); stage.update(); };
  const film = (v, ...list) => async (f) => {
    if (start !== v || way.length > 1) { if (start !== v) await f.set(1, v); else await f.press('Start again', 0.3); }
    led = true;
    for (const key of list) {
      let last = PLACES[where].p;
      const goal = PLACES[key].p, from = last;
      await f.move(from, goal, Math.min(0.9, 4.4 / list.length), (x, y) => {
        // The finger may come in large steps, so the places between are filled in.
        for (let k = 1; k <= 8 && where !== key; k++) take(last[0] + (x - last[0]) * k / 8, last[1] + (y - last[1]) * k / 8);
        last = [x, y];
      });
      finger = null;
    }
    led = false;
    stage.update();
  };
  const home = () => where === 'air' && way.length > 1;
  /** The places of the last round, from the air to the air. */
  const lastRound = () => way.slice(way.lastIndexOf('air', -2) + 1, -1);
  return {
    checks: {
      plant: () => !start && home() && lastRound().includes('plants') && !lastRound().includes('coal'), slow: () => !start && home() && lastRound().includes('rock'), burn: () => start === 1 && home(),
    },
    solve: { plant: walk(0, 'plants', 'soil', 'air'), slow: walk(0, 'sea', 'deep', 'rock', 'volcano', 'air'), burn: walk(1, 'chimney', 'air') },
    film: { plant: film(0, 'plants', 'soil', 'air'), slow: film(0, 'sea', 'deep', 'rock', 'volcano', 'air'), burn: film(1, 'chimney', 'air') },
  };
});
