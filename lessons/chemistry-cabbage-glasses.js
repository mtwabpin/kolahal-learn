// Red cabbage shows acids: five glasses from the kitchen, a jug of cabbage juice that colors them, and baking soda and lemon to
// change them. The color itself is the subject here, so the glasses have the theme's pink, violet, blue and green, and its name.
visual('chemistry-cabbage-glasses', (stage) => {
  // sour: portions of acid that are in the glass. Less than 0 is a base.
  const GLASSES = [['soap', 'water', -2], ['lemon', 'juice', 3], ['water', '', 0], ['baking', 'soda', -1], ['vinegar', '', 2]].map(([name, more, sour]) => ({ name: `${name} ${more}`.trim(), lines: [name, more], sour, first: sour, colored: false, soda: name === 'baking' }));
  const X = (i) => 36 + i * 72, TOP = 158, FLOOR = 246, HOME = { jug: [60, 46], soda: [180, 46], lemon: [300, 46] };
  const at = structuredClone(HOME);
  let held = null, last = null, fizz = null, time = 0;
  const VIOLET = 'var(--link, var(--accent))';
  const LOOKS = { '-2': ['blue-green', 'color-mix(in srgb, var(--good) 70%, var(--info))'], '-1': ['blue', 'var(--info)'], 0: ['violet', VIOLET], 1: ['purple', `color-mix(in srgb, var(--bad) 50%, ${VIOLET})`], 2: ['pink', 'var(--bad)'], 3: ['pink', 'var(--bad)'] };
  const look = (g) => LOOKS[g.sour], kind = (g) => (g.sour > 0 ? 'an acid' : g.sour < 0 ? 'a base' : 'neutral');
  const under = ([x, y]) => { const i = Math.round((x - 36) / 72); return y > 92 && i >= 0 && i < 5 && Math.abs(x - X(i)) < 34 ? i : null; };
  function add(what, i) {
    const g = GLASSES[i], bubbles = what === 'soda' ? g.sour > 0 : what === 'lemon' && g.sour === -1 && g.soda; // soap has no gas to give
    last = { what, i };
    fizz = bubbles ? i : null;
    if (bubbles) { time = 0; move.go(); }
    if (what === 'jug') g.colored = true;
    // Baking soda is a weak base: however much of it there is, the juice gets blue and not green.
    if (what === 'soda') { if (g.sour <= 0) g.soda = true; if (g.sour > -1) g.sour--; }
    if (what === 'lemon') { g.sour = Math.min(3, g.sour + 1); if (g.sour >= 0) g.soda = false; }
  }
  function settle() {
    if (!held) return;
    const i = under(at[held]);
    // The jug pours as it goes by. The other two give a portion when they are let go of.
    if (held === 'jug' && i !== null && !GLASSES[i].colored) add('jug', i);
    if (stage.held) return;
    if (held !== 'jug' && i !== null) add(held, i);
    at[held] = [...HOME[held]];
    held = null;
  }

  const svg = stage.svg(360, 288, 'Five glasses: soap water, lemon juice, water, baking soda and vinegar. Above them a jug of cabbage juice, a spoon of baking soda and half a lemon');
  const liquids = GLASSES.map((g, i) => {
    const x = X(i), fill = svg.add('path', { d: `M${x - 24} ${TOP + 16}H${x + 24}L${x + 20} ${FLOOR - 2}H${x - 20}Z`, class: 'plain' });
    svg.add('path', { d: `M${x - 27} ${TOP}L${x - 21} ${FLOOR}H${x + 21}L${x + 27} ${TOP}`, class: 'bold', style: 'stroke:var(--text);stroke-opacity:.7' });
    g.lines.forEach((t, k) => t && svg.add('text', { x, y: 264 + k * 16, class: 'middle' }, t));
    return { fill, word: svg.add('text', { x, y: TOP - 9, class: 'middle', style: 'fill:var(--text)' }) };
  });
  const foam = svg.group(), tools = {};
  for (const [k, name] of [['jug', 'cabbage juice'], ['soda', 'baking soda'], ['lemon', 'lemon']]) { svg.add('text', { x: HOME[k][0], y: 90, class: 'middle' }, name); tools[k] = svg.group(); }
  const jug = tools.jug.group();
  jug.add('path', { d: 'M-14 -4H14L16 18H-16Z', class: 'plain', style: `fill:${VIOLET}` });
  jug.add('path', { d: 'M-20 -20L-13 -14L-17 19H17L14 -20ZM15 -12Q30 -12 28 2T16 10', class: 'bold', style: 'stroke:var(--text)' });
  tools.soda.add('path', { d: 'M18 -3L44 -20', class: 'heavy', style: 'stroke:var(--muted)' });
  tools.soda.add('path', { d: 'M-16 -2Q-8 -15 0 -15T16 -2Z', class: 'plain', style: 'fill:var(--text)' });
  tools.soda.add('path', { d: 'M-20 -3H20Q16 12 0 12T-20 -3Z', style: 'fill:var(--card);stroke:var(--muted);stroke-width:2.5' });
  tools.lemon.add('circle', { r: 18, class: 'b area bold' });
  tools.lemon.add('path', { d: 'M0 -13V13M-11.3 -6.5L11.3 6.5M-11.3 6.5L11.3 -6.5', class: 'b' });
  for (const k of Object.keys(HOME)) tools[k].add('circle', { r: 27, class: 'halo', style: 'stroke:var(--muted)' });
  function draw() {
    settle();
    GLASSES.forEach((g, i) => {
      svg.set(liquids[i].fill, { style: g.colored ? `fill:${look(g)[1]};fill-opacity:.85` : 'fill:var(--muted);fill-opacity:.16' });
      svg.set(liquids[i].word, {}, g.colored ? look(g)[0] : '');
    });
    for (const [k, g] of Object.entries(tools)) svg.set(g.root, { transform: `translate(${at[k].map((v) => round(v, 1)).join(' ')})` });
    svg.set(jug.root, { transform: held === 'jug' && under(at.jug) !== null ? 'rotate(-32)' : '' });
    foam.clear();
    if (fizz !== null) for (let k = 0; k < 9; k++) foam.add('circle', { cx: X(fizz) - 16 + k * 29 % 33, cy: FLOOR - 8 - (k * 0.37 + time * 0.9) % 1 * 58, r: 3, style: 'fill:var(--card);stroke:var(--text);stroke-width:1' });
  }
  const move = stage.motion((s) => { time += s; if (time > 2.5) { fizz = null; move.rest(); } draw(); }, { go: false });
  stage.drawn(draw);
  for (const [k, label] of [['jug', 'Cabbage juice into glass'], ['soda', 'Baking soda into glass'], ['lemon', 'Lemon juice into glass']]) {
    stage.handle({
      at: () => at[k], to: (x, y) => { held = k; at[k] = [limit(x, 24, 336), limit(y, 28, 190)]; },
      axes: [{ label, min: 0, max: 5, step: 1, get: () => (last?.what === k ? last.i + 1 : 0), set: (v) => { if (v >= 1) add(k, Math.round(v) - 1); }, say: (v) => (v ? GLASSES[v - 1].name : 'none') }],
    });
  }
  stage.numbers(() => {
    if (!last) return 'Without cabbage juice they all look alike';
    const g = GLASSES[last.i];
    if (!g.colored) return 'Nothing can be seen without cabbage juice';
    return g.sour === g.first ? `**${g.name}**: ${look(g)[0]}, so it is ${kind(g)}` : `**${g.name}** now: ${look(g)[0]}, ${kind(g)}`;
  });
  stage.buttons([['Fresh glasses', () => { for (const g of GLASSES) [g.sour, g.colored, g.soda] = [g.first, false, g.first === -1]; last = fizz = null; }]]);
  const pour = () => { for (const g of GLASSES) g.colored = true; };
  const vinegar = () => GLASSES[4].colored && GLASSES[4].sour === 0, soap = () => GLASSES[0].colored && GLASSES[0].sour >= 2;
  const until = (i, what, done) => () => { pour(); for (let n = 0; n < 9 && !done(); n++) add(what, i); stage.update(); };
  return {
    checks: { colors: () => GLASSES.every((g) => g.colored) && !held, vinegar, soap },
    solve: { colors: () => { pour(); last = { what: 'jug', i: 4 }; stage.update(); }, vinegar: until(4, 'soda', vinegar), soap: until(0, 'lemon', soap) },
    film: {
      colors: async (film) => { for (let i = 0; i < 5; i++) if (!GLASSES[i].colored) await film.move(HOME.jug, [X(i), 124], 0.35); },
      vinegar: async (film) => { for (let n = 0; n < 3 && !vinegar(); n++) await film.move(HOME.soda, [X(4), 126], 0.8); await film.wait(0.4); },
      soap: async (film) => { for (let n = 0; n < 4 && !soap(); n++) await film.move(HOME.lemon, [X(0), 126], 0.6); },
    },
  };
});
