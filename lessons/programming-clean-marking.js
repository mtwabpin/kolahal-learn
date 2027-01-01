// Mark and sweep: 24 places of memory. A finger walks along the arrows and marks what can be reached. Then a sweep goes over all places and frees the rest.
visual('programming-clean-marking', (stage) => {
  const W = 360, H = 296, COLS = 6, ROWS = 4, P = 58, TOP = 62, INK = 'stroke:none;fill:var(--text);font-weight:600', MONO = 'font-family:var(--mono);';
  const MAP = ['A.DEH.', 'BP.FIQ', '.CRG.S', 'T.U.JK'].join('');
  const LINKS = { A: 'B', B: 'C', D: 'E', E: 'F', F: 'GI', H: 'I', I: 'J', J: 'K', P: 'B', Q: 'S', S: 'Q', R: 'G' };
  const ROOTS = [['page', 'A', 35], ['list', 'D', 151], ['photo', 'H', 267]];
  const cell = (c) => MAP.indexOf(c), spot = (i) => [35 + (i % COLS) * P, TOP + 26 + Math.floor(i / COLS) * P];
  const things = [...MAP].filter((c) => c !== '.');
  let on, state, swept, hand; // state: 'wait' or 'done' for each thing that was seen. swept: how many places the sweep has passed, or null. hand: seconds
  /** Everything that can be reached from the names that are there. */
  function live(list = ROOTS.filter((_, k) => on[k]).map((r) => r[1])) {
    const out = new Set(), go = (c) => { if (!out.has(c)) { out.add(c); [...LINKS[c] ?? ''].forEach(go); } };
    list.forEach(go);
    return out;
  }
  const see = (c) => { state[c] ??= 'wait'; };
  const prepare = () => { state = {}; swept = null; hand = 0; ROOTS.forEach(([, c], k) => { if (on[k]) see(c); }); };
  const begin = () => { run.rest(); on = [true, true, true]; prepare(); };
  const mark = (c) => { if (swept === null && state[c] === 'wait') { state[c] = 'done'; [...LINKS[c] ?? ''].forEach(see); } };
  function name(k) { if (swept !== null) return; on[k] = !on[k]; prepare(); }
  function sweep() {
    if (swept !== null) return;
    swept = stage.calm ? 24 : 0;
    hand = 0;
    if (!stage.calm) run.go();
  }
  const run = stage.motion((s) => { hand += s; swept = Math.min(24, Math.floor(hand / 0.07)); if (swept === 24) { run.rest(); stage.update(); } else draw(); }, { go: false, held: false });
  const freed = (c) => swept !== null && !state[c] && cell(c) < swept;
  const waiting = () => Object.values(state).filter((s) => s === 'wait').length, marked = () => Object.keys(state).length - waiting();
  const over = () => swept === 24, lost = () => [...live()].filter((c) => !state[c]).length;
  on = [true, true, true];
  prepare();

  const svg = stage.svg(W, H, 'Three names at the top, and 24 places of memory with 17 things in them. Arrows lead from the names and from thing to thing'), g = svg.group(), keys = svg.group();
  function draw() {
    g.clear();
    g.add('rect', { x: 2, y: TOP - 4, width: W - 4, height: ROWS * P + 2, rx: 14, class: 'grid' });
    ROOTS.forEach(([word, c, x], k) => {
      const wide = 78, x0 = x - 31;
      g.add('rect', { x: x0, y: 4, width: wide, height: 34, rx: 10, class: on[k] ? 'e area bold' : 'f dashed' });
      g.add('text', { x: x0 + wide / 2, y: 26, class: 'middle', style: `${INK};${MONO}font-size:15px${on[k] ? '' : ';fill:var(--muted)'}` }, word);
      if (on[k]) g.arrow('e bold').to(x, 39, x, spot(cell(c))[1] - 20, 9);
    });
    for (let i = 0; i < 24; i++) {
      const c = MAP[i], [x, y] = spot(i);
      if (swept !== null && swept < 24 && i === swept) g.add('rect', { x: x - 27, y: y - 26, width: 54, height: 52, rx: 12, class: 'e area bold' });
      if (c === '.' || freed(c)) { g.add('rect', { x: x - 19, y: y - 18, width: 38, height: 36, rx: 9, class: 'f dashed', style: `stroke-opacity:${c === '.' ? 0.35 : 0.9}` }); if (c !== '.') g.add('text', { x, y: y + 5, class: 'middle' }, 'free'); continue; }
      const kind = state[c] === 'done' ? 'd' : state[c] ? 'b' : 'f';
      g.add('rect', { x: x - 19, y: y - 18, width: 38, height: 36, rx: 9, class: `${kind} ${kind === 'b' ? 'dashed heavy' : kind === 'd' ? 'area bold' : 'bold'}` });
      g.add('text', { x, y: y + 6, class: 'middle', style: `${INK};font-size:16px` }, c);
    }
    for (const [c, all] of Object.entries(LINKS)) {
      if (freed(c)) continue;
      for (const t of all) {
        const [x1, y1] = spot(cell(c)), [x2, y2] = spot(cell(t)), both = (LINKS[t] ?? '').includes(c) ? 8 : 0, l = Math.hypot(x2 - x1, y2 - y1), [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
        const out = Math.min(20 / Math.abs(ux || 1e-6), 19 / Math.abs(uy || 1e-6)), [sx, sy] = [-uy * both, ux * both];
        g.arrow(`${freed(t) ? 'c' : state[c] === 'done' ? 'd' : 'f'} bold`).to(x1 + ux * out + sx, y1 + uy * out + sy, x2 - ux * out + sx, y2 - uy * out + sy, 9);
      }
    }
  }
  stage.drawn(draw);
  function tap(x, y) {
    if (y < 50) { const k = ROOTS.findIndex((r) => x > r[2] - 40 && x < r[2] + 56); if (k >= 0) name(k); } else {
      const i = Math.floor((x - 6) / P) + Math.floor((y - TOP + 3) / P) * COLS;
      if (x >= 6 && y > TOP - 4 && MAP[i] && MAP[i] !== '.') mark(MAP[i]);
    }
    stage.update();
  }
  stage.tap(tap);
  // For a keyboard: each thing and each name is a button.
  const key = (x, y, width, height, label, act) => keys.add('rect', { x, y, width, height, class: 'plain', style: 'fill:transparent', role: 'button', tabindex: 0, 'aria-label': label })
    .addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); stage.update(); } });
  ROOTS.forEach(([word, , x], k) => key(x - 33, 0, 82, 50, `The name ${word}`, () => name(k)));
  for (const c of things) { const [x, y] = spot(cell(c)); key(x - 27, y - 27, 54, 54, `Thing ${c}`, () => mark(c)); }
  stage.numbers(() => (over() ? `marked: **${marked()}** | places swept: **24** | freed: **${things.filter(freed).length}**` : `[d:marked: **${marked()}**] | [b:waiting: **${waiting()}**]`));
  stage.buttons([['Sweep', sweep], ['Start again', begin]]);
  const WALK = { clean: 'ABCDEFGHIJK', early: 'ABDH', hold: 'ABCHIJK' };
  const GLIDE = { clean: [['AB', 'CDEFG'], ['HJ', 'K']], early: [['AB', 'D'], ['H', '']], hold: [['AB', 'C'], ['HJ', 'K']] };
  const solve = (w, names) => () => { run.rest(); on = names; prepare(); [...WALK[w]].forEach(mark); swept = 24; stage.update(); };
  const film = (w) => async (film) => {
    if (swept !== null || marked()) await film.press('Start again', 0.1);
    if (w === 'hold') await film.tap(159, 21);
    // The film would be too long with every tap: the finger glides along a column, and the rest is marked by itself.
    for (const [[c, last], rest] of GLIDE[w]) {
      await (last ? film.move(spot(cell(c)), spot(cell(last)), 0.7, tap) : film.tap(...spot(cell(c))));
      [...rest].forEach(mark);
      stage.update();
    }
    await film.press('Sweep', 1.8);
  };
  return {
    checks: {
      clean: () => over() && on.every(Boolean) && !waiting() && !lost(),
      early: () => over() && lost() > 0,
      hold: () => over() && !on[1] && on[0] && on[2] && !waiting(),
    },
    solve: { clean: solve('clean', [true, true, true]), early: solve('early', [true, true, true]), hold: solve('hold', [true, false, true]) },
    film: { clean: film('clean'), early: film('early'), hold: film('hold') },
  };
});
