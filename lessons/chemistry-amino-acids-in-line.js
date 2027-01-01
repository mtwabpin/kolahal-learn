// Amino acids join to a chain: each link sets a molecule of water free, and each order gives another molecule. The finger pulls the amino
// acids up into the chain, by their side chains, and changes their places.
visual('chemistry-amino-acids-in-line', (stage) => {
  const KINDS = [{ name: 'glycine', short: 'Gly', side: 'H', c: 'f' }, { name: 'alanine', short: 'Ala', side: 'CH₃', c: 'b' }, { name: 'serine', short: 'Ser', side: 'CH₂OH', c: 'd' }];
  const X = (k) => 62 + 118 * k, CHAIN = 48, TRAY = 186, SIDE = 42;
  // chain: which ones are in it, from the left. drag: the one under the finger, and where it is.
  let chain = [0], drag = null;
  const found = new Set();
  const home = (i) => { const k = chain.indexOf(i); return k < 0 ? [X(i), TRAY] : [X(k), CHAIN]; };
  const at = (i) => (drag?.i === i ? drag.p : home(i));
  /** Puts [i] in the chain at place [k], or takes it out of it with a k below 0. */
  function place(i, k) {
    chain = chain.filter((j) => j !== i);
    if (k >= 0) chain.splice(Math.min(k, chain.length), 0, i);
    note();
  }
  function note() { if (!drag && chain.length === 3) found.add(chain.join('')); }

  const svg = stage.svg(360, 280, 'Three amino acids, with a place above where they join to a chain'), links = svg.group(), things = svg.group();
  function draw() {
    if (drag && !stage.held) { drag = null; note(); }
    links.clear();
    things.clear();
    // The links of the chain, where none of the two is under the finger.
    const firm = (k) => k >= 0 && k < chain.length && drag?.i !== chain[k];
    const linked = (k) => firm(k) && firm(k + 1);
    for (let k = 0; k < 2; k++) if (linked(k)) {
      links.add('path', { d: `M${X(k) + 44} ${CHAIN}H${X(k + 1) - 47}`, class: 'e heavy' });
      things.add('rect', { x: X(k) + 41, y: 2, width: 40, height: 22, rx: 11, class: 'a area' });
      things.add('text', { x: X(k) + 61, y: 18, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'H₂O');
    }
    for (const i of [0, 1, 2].sort((a, b) => (drag?.i === a) - (drag?.i === b))) {
      const [x, y] = at(i), { side, c, name } = KINDS[i], k = chain.indexOf(i), text = { style: 'fill:var(--text)' };
      things.add('path', { d: `M${x - 24} ${y}H${x - 12}M${x + 12} ${y}H${x + 20}M${x} ${y + 8}V${y + SIDE - 14}`, class: 'bold', style: 'stroke:var(--text)' });
      things.add('text', { x, y: y + 5, class: 'middle', ...text }, 'CH');
      things.add('text', { x: x - 26, y: y + 5, class: 'end', ...text }, linked(k - 1) ? 'NH' : 'H₂N');
      things.add('text', { x: x + 22, y: y + 5, ...text }, linked(k) ? 'CO' : 'COOH');
      things.add('rect', { x: x - 29, y: y + SIDE - 15, width: 58, height: 32, rx: 11, style: 'fill:var(--card)' });
      things.add('rect', { x: x - 29, y: y + SIDE - 15, width: 58, height: 32, rx: 11, class: `${c} bold area` });
      things.add('text', { x, y: y + SIDE + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, side);
      things.add('text', { x, y: y + SIDE + 35, class: `${c} middle` }, name);
    }
  }
  stage.drawn(draw);
  KINDS.forEach((kind, i) => stage.handle({
    at: () => { const [x, y] = at(i); return [x, y + SIDE]; },
    to: (x, y) => {
      drag = { i, p: [limit(x, 56, 304), limit(y - SIDE, 30, 196)] };
      place(i, drag.p[1] < 128 ? limit(Math.round((drag.p[0] - X(0)) / 118), 0, 2) : -1);
    },
    axes: [{ label: `${kind.name}: place in the chain`, min: 0, max: 3, step: 1, get: () => chain.indexOf(i) + 1, set: (v) => { drag = null; place(i, v - 1); }, say: (v) => (v ? `place ${v}` : 'not in it') }],
  }));
  stage.numbers(() => {
    const free = Math.max(0, chain.length - 1);
    return `${chain.length ? `**${chain.map((i) => KINDS[i].short).join('-')}**` : 'no chain'} | [a:water set free: ${free}] | orders of three: ${found.size}`;
  });
  const go = (...lists) => () => { drag = null; for (const list of lists) { chain = [...list]; note(); } stage.update(); };
  const lift = async (film, i, k) => { const [x, y] = at(i); await film.move([x, y + SIDE], [X(k), CHAIN + SIDE], 0.8); };
  return {
    checks: { bond: () => !drag && chain.length >= 2, three: () => !drag && chain.length === 3, orders: () => !drag && found.size >= 4 },
    solve: { bond: go([0, 1]), three: go([0, 1, 2]), orders: go([0, 1, 2], [0, 2, 1], [2, 0, 1], [2, 1, 0]) },
    film: {
      bond: async (film) => { await lift(film, 1, 1); await film.wait(0.5); },
      three: async (film) => { await lift(film, 2, 2); await film.wait(0.5); },
      orders: async (film) => { await lift(film, 2, 1); await lift(film, 2, 0); await lift(film, 1, 1); },
    },
  };
});
