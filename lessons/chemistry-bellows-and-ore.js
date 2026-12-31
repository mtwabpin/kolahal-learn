// Metal from stone: ore and charcoal in a furnace. A finger pumps the bellows, and when it is hot enough the carbon takes
// the oxygen out of the ore. Then the metal melts, if the furnace gets that hot.
visual('chemistry-bellows-and-ore', (stage) => {
  // from: where carbon begins to win the oxygen in this furnace, in °C. melts: the metal alone. row: a row of the ore, M for the metal.
  const ORES = [
    { name: 'Copper', symbol: 'Cu', color: 'e', from: 400, melts: 1085, row: 'MOMOMO' }, { name: 'Iron', symbol: 'Fe', color: 'b', from: 700, melts: 1538, row: 'OMOMO' }, { name: 'Aluminum', symbol: 'Al', color: 'd', from: Infinity, melts: 660, row: 'OMOMO' },
  ];
  const LEFT = 98, RIGHT = 266, FLOOR = 262, UP = 168, DOWN = 236, START = 350, MOST = 1600, BLOW = 250, R = 11.5;
  let kind = 0, heat = START, hand = UP, atoms = [];
  const ore = () => ORES[kind];
  /** How many of the 6 carbon atoms have taken their two oxygen atoms along. */
  const gone = () => limit(Math.floor((heat - ore().from) / 40) + 1, 0, 6);
  const free = () => gone() === 6, molten = () => free() && heat >= ore().melts;
  function fresh() {
    [heat, hand, atoms] = [START, UP, []];
    const { row } = ore(), wide = row.length;
    let metals = 0, oxygens = 0;
    for (let r = 3; r >= 0; r--) for (let c = 0; c < wide; c++) {
      // Every other row begins with the other kind where that keeps the numbers right.
      const what = (kind === 0 && r % 2 ? [...row].reverse().join('') : row)[c], home = [182 + (c - (wide - 1) / 2) * 25, 118 + r * 25];
      atoms.push({ what, home, i: what === 'M' ? metals++ : oxygens++, x: home[0], y: home[1] });
    }
    for (let i = 0; i < 6; i++) { const home = [119 + i * 25, 246]; atoms.push({ what: 'C', home, i, x: home[0], y: home[1] }); }
  }
  /** Where an atom belongs now. Two oxygen atoms leave with one carbon atom, at the top. */
  function to(a) {
    const n = gone(), j = a.what === 'O' ? Math.floor(a.i / 2) : a.i;
    if (a.what !== 'M' && j < n) return [120 + j % 3 * 62 + (a.what === 'O' ? (a.i % 2 ? 14 : -14) : 0), j < 3 ? 14 : 41];
    // Without their oxygen the metal atoms come together at the bottom.
    if (a.what === 'M' && free()) return [182 + (a.i % 6 - (a.i < 6 || kind === 0 ? 2.5 : 0.5)) * 24, FLOOR - 14 - Math.floor(a.i / 6) * 22];
    return a.home;
  }
  const arrive = () => { for (const a of atoms) [a.x, a.y] = to(a); };
  fresh();

  const svg = stage.svg(360, 306, 'A furnace with ore and charcoal, bellows at its left and a thermometer at its right');
  const Y = (t) => 262 - t / 1800 * 222;
  const glow = svg.add('rect', { x: LEFT, y: 66, width: RIGHT - LEFT, height: FLOOR - 64, class: 'c area plain' });
  svg.add('path', { d: `M${LEFT - 3} 64V${FLOOR + 2}H${RIGHT + 3}V64`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7;stroke-width:6' });
  const pool = svg.add('rect', { x: LEFT + 2, width: RIGHT - LEFT - 4, rx: 6, class: 'solid plain' });
  const balls = svg.group();
  // The bellows: two boards that are joined at the nozzle, and leather between them.
  const leather = svg.add('path', { class: 'f area plain' }), board = svg.add('line', { x1: 88, y1: 250, x2: 14, class: 'heavy', style: 'stroke:var(--text)' });
  svg.add('path', { d: `M14 268L88 256H${LEFT}M88 250H${LEFT}`, class: 'heavy', style: 'stroke:var(--text)' });
  svg.add('text', { x: 46, y: 292, class: 'middle' }, 'bellows');
  const halo = svg.add('circle', { cx: 26, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 26, r: 8, class: 'e grip' });
  // The thermometer, with a mark where the metal melts.
  svg.add('rect', { x: 286, y: 32, width: 10, height: 234, rx: 5, class: 'area plain' });
  const mercury = svg.add('rect', { x: 286, width: 10, rx: 5, class: 'c solid plain' }), melt = svg.add('line', { x1: 282, x2: 302, class: 'bold', style: 'stroke:var(--text)' });
  const meltText = [svg.add('text', { x: 306 }), svg.add('text', { x: 306 }, 'melts')];
  function draw() {
    const { symbol, color, melts } = ore();
    if (stage.calm) arrive();
    svg.set(glow, { style: `fill-opacity:${round(0.08 + (heat - START) / (MOST - START) * 0.3, 2)}` });
    svg.show(pool, molten());
    svg.set(pool, { class: `${color} solid plain`, y: FLOOR - 50, height: 48, style: 'fill-opacity:.45' });
    balls.clear();
    for (const a of atoms) {
      const c = { M: color, O: 'a', C: 'f' }[a.what];
      balls.add('circle', { cx: a.x, cy: a.y, r: R, class: `${c} dot`, style: 'stroke-width:1.5' });
      balls.add('text', { x: a.x, y: a.y + 4, class: 'middle on', style: 'font-size:12px' }, a.what === 'M' ? symbol : a.what);
    }
    const end = hand - 6;
    svg.set(leather, { d: `M88 250L14 ${end}Q34 ${(end + 268) / 2} 14 268L88 256Z` });
    svg.set(board, { y2: end });
    for (const e of [halo, grip]) svg.set(e, { cy: hand });
    svg.set(mercury, { y: Y(heat), height: 266 - Y(heat) });
    svg.set(melt, { y1: Y(melts), y2: Y(melts) });
    svg.set(meltText[0], { y: Y(melts) + 1 }, `${melts} °C`);
    svg.set(meltText[1], { y: Y(melts) + 16 });
  }
  stage.drawn(draw);
  const move = stage.motion((s) => {
    let far = 0;
    for (const a of atoms) { const [x, y] = to(a), k = Math.min(1, s * 4); a.x += (x - a.x) * k; a.y += (y - a.y) * k; far = Math.max(far, Math.hypot(x - a.x, y - a.y)); }
    if (far < 0.3) { arrive(); move.rest(); }
    draw();
  }, { go: false, held: false });
  /** Pressing the handle down blows air into the fire. Pulling it up only fills the bellows. */
  function pump(y) {
    y = limit(y, UP, DOWN);
    if (y > hand) heat = Math.min(MOST, heat + (y - hand) / (DOWN - UP) * BLOW);
    hand = y;
    if (!stage.calm) move.go();
  }
  stage.handle({ at: () => [26, hand], way: 'upright', to: (x, y) => pump(y), axes: [{ label: 'Bellows', min: 0, max: 1, step: 1, get: () => Number(hand > (UP + DOWN) / 2), set: (v) => pump(v ? DOWN : UP), say: (v) => (v ? 'pressed down' : 'pulled up') }] });
  stage.numbers(() => `${say(Math.round(heat / 10) * 10)} °C | ${molten() ? `**liquid ${ore().name.toLowerCase()}**` : free() ? `**${ore().name.toLowerCase()}**, without oxygen` : gone() ? `[a:oxygen] is leaving with [f:carbon]` : `${ore().name.toLowerCase()} ore and [f:carbon]`}`);
  stage.choice({ label: 'The ore', options: ORES.map((o) => o.name), get: () => kind, set: (v) => { kind = v; fresh(); } });
  const go = (k, t) => () => { if (kind !== k) { kind = k; fresh(); } heat = t; if (!stage.calm) move.go(); stage.update(); };
  const strokes = (k) => async (film) => {
    if (kind !== k) await film.set(1, k);
    for (let i = 0; i < 3; i++) { await film.move([26, UP], [26, DOWN], 0.3); if (i < 2) await film.move([26, DOWN], [26, UP], 0.2); }
    await film.wait(1);
  };
  return {
    checks: { copper: () => kind === 0 && molten(), iron: () => kind === 1 && free(), aluminum: () => kind === 2 && heat >= MOST - 1 },
    solve: { copper: go(0, 1100), iron: go(1, 1100), aluminum: go(2, MOST) },
    film: { copper: strokes(0), iron: strokes(1), aluminum: strokes(2) },
  };
});
