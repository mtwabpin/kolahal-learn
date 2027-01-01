// Adding HBr to a double bond: the H⁺ goes to one of two carbons, and the other one is left with the charge. Under the molecule is the energy of both ways, with the
// ball under the hydrogen. Then Br⁻ joins.
visual('chemistry-arrow-double-bond', (stage) => {
  // Carbon neighbors of the left and the right carbon of the double bond, apart from each other.
  const KINDS = [{ name: 'Ethene', arms: [0, 0] }, { name: 'Propene', arms: [0, 1] }, { name: 'Methylpropene', arms: [0, 2] }];
  // Energy to pull Cl⁻ off a chloride in a gas, kJ/mol, by the number of carbon neighbors: OpenStax, Organic Chemistry, figure 7.11. Here only the differences count.
  const COST = [null, 810, 710, 680], X = [116, 226], Y = 92, H0 = [171, 26], BR0 = [171, 146], MID = 171, FLOOR = 276;
  let kind = 1, side = 0, h = [...H0], joined = false, br = [...BR0], bound = false, was = false, hill = false;
  const reset = () => { [side, h, joined, br, bound, hill] = [0, [...H0], false, [...BR0], false, false]; };
  const neighbors = (s) => KINDS[kind].arms[s] + 1, cost = (s) => COST[neighbors(s)];
  const spotH = (s) => [X[s < 0 ? 0 : 1], 44], spotBr = () => [X[side < 0 ? 1 : 0], 140];
  /** How far along: 0.6 is the ion, 1 the product. */
  const way = () => {
    if (!joined) return 0.56 * limit(Math.abs(h[0] - MID) / 55, 0, 1);
    return bound ? 1 : 0.6 + 0.38 * limit(1 - Math.hypot(br[0] - spotBr()[0], br[1] - spotBr()[1]) / 55, 0, 1);
  };
  const facing = () => (joined ? side : h[0] < MID ? -1 : 1);
  /** The energy on the way with H going to side [s]: two hills with the ion in the dip between. 0 is the start, 1 is 100 kJ/mol above a charge with two neighbors. */
  const level = (s) => 0.5 + (cost(s < 0 ? 1 : 0) - 710) / 200;
  const mix = (a, b, t) => a + (b - a) * (1 - Math.cos(Math.PI * limit(t, 0, 1))) / 2;
  const energy = (s, v) => {
    const top = level(s), knots = [[0, 0], [0.45, top + 0.1], [0.6, top], [0.72, top + 0.06], [1, -0.2]], i = Math.max(1, knots.findIndex(([k]) => k >= v - 1e-9));
    return mix(knots[i - 1][1], knots[i][1], (v - knots[i - 1][0]) / (knots[i][0] - knots[i - 1][0]));
  };
  const EX = (s, v) => MID + s * v * 138, EY = (e) => FLOOR - e * 82;
  const add = (s) => { side = s; joined = true; h = spotH(s); hill = s; };
  function letGo() {
    if (!joined) { if (Math.abs(h[0] - MID) > 40 && h[1] < 84) add(h[0] < MID ? -1 : 1); else h = [...H0]; } else if (!bound && Math.hypot(h[0] - spotH(side)[0], h[1] - spotH(side)[1]) > 4) { joined = false; h = [...H0]; }
    if (joined && Math.hypot(br[0] - spotBr()[0], br[1] - spotBr()[1]) < 34) { bound = true; br = spotBr(); } else { bound = false; br = [...BR0]; }
  }

  const svg = stage.svg(360, 306, 'A molecule with a double bond, H⁺ above it, Br⁻ below it, and under that the energy of two ways');
  const fields = ['left', 'right'].map(() => svg.add('path', { class: 'f bold', style: 'fill:none' })), ball = svg.add('circle', { r: 8, class: 'e dot' });
  const marks = [0, 1].map(() => svg.add('text', { class: 'middle' }));
  const picture = svg.group();
  const line = (x1, y1, x2, y2, c = 'f heavy') => picture.add('line', { x1, y1, x2, y2, class: c });
  const atom = (x, y, r, c, text) => { picture.add('circle', { cx: x, cy: y, r, class: `${c} dot` }); picture.add('text', { x, y: y + 4.5, class: 'middle on', style: text.length > 2 ? 'font-size:12px' : null }, text); };
  const sign = (x, y, c, text) => picture.add('text', { x, y, class: `${c} strong middle`, style: 'font-size:21px' }, text);
  function draw() {
    if (stage.held) was = true; else if (was) { was = false; letGo(); }
    picture.clear();
    [-1, 1].forEach((s, i) => {
      let d = '';
      for (let k = 0; k <= 40; k++) d += `${k ? 'L' : 'M'}${EX(s, k / 40).toFixed(1)} ${EY(energy(s, k / 40)).toFixed(1)}`;
      svg.set(fields[i], { d, class: way() && facing() === s ? 'e heavy' : 'f bold' });
      svg.set(marks[i], { x: EX(s, 0.6) - s * 4, y: Math.min(EY(level(s)) + 24, 292) }, level(-1) === level(1) ? 'equal' : level(s) < level(-s) ? 'lower' : 'higher');
    });
    svg.set(ball, { cx: EX(facing(), way()), cy: EY(energy(facing(), way())) - 7 });
    const arms = KINDS[kind].arms, plus = joined && !bound ? (side < 0 ? 1 : 0) : -1;
    for (let k = 0; k < arms[1]; k++) { const y = arms[1] === 1 ? Y : Y + (k ? 34 : -34); line(X[1], Y, 294, y); atom(294, y, 18, 'f', 'CH₃'); }
    if (joined) line(X[0], Y, X[1], Y); else for (const d of [-4.5, 4.5]) line(X[0], Y + d, X[1], Y + d, d < 0 ? 'b heavy' : 'f heavy');
    if (joined) line(...h, X[side < 0 ? 0 : 1], Y, 'b heavy');
    if (bound) line(...br, br[0], Y, 'a heavy');
    X.forEach((x, i) => atom(x, Y, 19, plus === i ? 'c' : 'f', ['CH₂', 'CH', 'C'][i ? arms[1] : 0]));
    if (plus >= 0) sign(X[plus] + (plus ? -27 : -28), Y - 14, 'c', '+');
    // The pair of the double bond that gets the hydrogen: a curly arrow from its middle.
    if (!joined) {
      const [x, y] = h, from = [MID, Y - 9], m = [(x + MID) / 2 + (x < MID ? 22 : -22), (y + from[1]) / 2 + 6], l = Math.hypot(x - m[0], y + 18 - m[1]) || 1, [ux, uy] = [(x - m[0]) / l, (y + 18 - m[1]) / l], e = [x, y + 18];
      if (from[1] - e[1] > 14) {
        picture.add('path', { d: `M${from}Q${m} ${e[0] - ux * 8} ${e[1] - uy * 8}`, class: 'b bold', style: 'fill:none' });
        picture.add('path', { d: `M${e}L${e[0] - ux * 11 - uy * 5} ${e[1] - uy * 11 + ux * 5}L${e[0] - ux * 11 + uy * 5} ${e[1] - uy * 11 - ux * 5}Z`, class: 'b solid' });
      }
      for (const d of [-7, 7]) picture.add('circle', { cx: MID + d * 0.8, cy: Y - 4.5, r: 4, class: 'b solid plain' });
    }
    if (!bound) picture.add('circle', { cx: h[0], cy: h[1], r: 20, class: 'c halo' });
    atom(...h, 14, 'c', 'H');
    if (!joined) sign(h[0] + 25, h[1] + 2, 'c', '+');
    picture.add('circle', { cx: br[0], cy: br[1], r: 22, class: 'a halo' });
    atom(...br, 17, 'a', 'Br');
    if (!bound) sign(br[0] + 29, br[1] + 4, 'a', '−');
  }
  stage.drawn(draw);
  const hydrogen = stage.handle({
    at: () => h, to: (x, y) => { if (!bound) { if (joined) { joined = false; } h = [limit(x, 60, 300), limit(y, 18, 130)]; } },
    axes: [{ label: 'H⁺ goes to the carbon', min: -1, max: 1, step: 1, get: () => (joined ? side : 0), set: (v) => { if (bound) return; if (Math.round(v)) add(Math.round(v)); else { joined = false; h = [...H0]; } }, say: (v) => (v < 0 ? 'left' : v > 0 ? 'right' : 'none') }],
  });
  stage.handle({
    at: () => br, to: (x, y) => { bound = false; br = [limit(x, 24, 336), limit(y, 24, 156)]; },
    axes: [{ label: 'Br⁻ joins the ion', min: 0, max: 1, step: 1, get: () => Number(bound), set: (v) => { bound = joined && v >= 0.5; br = bound ? spotBr() : [...BR0]; }, say: (v) => (v ? 'bound' : 'apart') }],
  });
  const shown = () => hydrogen.show(!bound);
  stage.again.push(shown);
  shown();
  stage.numbers(() => {
    const s = facing(), n = neighbors(s < 0 ? 1 : 0), d = cost(s < 0 ? 1 : 0) - cost(s < 0 ? 0 : 1);
    if (!way()) return 'H⁺ can go to either carbon';
    return `[c:+] next to **${n}** carbon${n > 1 ? 's' : ''} | ${d ? `**${Math.abs(d)} kJ/mol** ${d < 0 ? 'less' : 'more'} than on the other` : 'the same on both'}`;
  });
  stage.choice({ label: 'The molecule', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { kind = v; reset(); } });
  const set = (k, s) => () => { kind = k; reset(); add(s); if (s < 0) { bound = true; br = spotBr(); } stage.update(); };
  return {
    checks: {
      low: () => !stage.held && kind === 1 && side < 0 && bound,
      high: () => !stage.held && kind === 1 && side > 0 && joined,
      third: () => !stage.held && kind === 2 && side < 0 && bound,
    },
    solve: { low: set(1, -1), high: set(1, 1), third: set(2, -1) },
    film: {
      low: async (film) => { await film.move([...H0], spotH(-1), 1.2); await film.wait(0.4); await film.move([...BR0], [X[1], 140], 1); },
      high: async (film) => { if (bound) { await film.move([...br], BR0, 0.7); await film.move([...h], H0, 0.7); } await film.move([...H0], spotH(1), 1.3); },
      third: async (film) => { await film.set(2, 2); await film.move([...H0], spotH(-1), 1.2); await film.wait(0.3); await film.move([...BR0], [X[1], 140], 1); },
    },
  };
});
