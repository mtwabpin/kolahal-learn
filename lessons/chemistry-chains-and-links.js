// Why some plastics melt and others don't: long chains side by side, with no links between them, a few, or many. A finger
// pulls at the end of one chain, cold and hot.
visual('chemistry-chains-and-links', (stage) => {
  const ROWS = 5, BEADS = 12, STEP = 19, LEFT = 22, MINE = 2;
  // gives: how far the net gives way when it is pulled. Without links it depends on the heat.
  const KINDS = [{ name: 'No links', like: 'a plastic bottle', gives: 7 }, { name: 'Few links', like: 'a rubber band', gives: 105 }, { name: 'Many links', like: 'the handle of a pan', gives: 5 }];
  const home = (r, c) => [LEFT + c * STEP, 44 + r * 41 + 15 * Math.sin(c * 1.05 + r * 2.1)];
  const last = home(MINE, BEADS - 1);
  let kind = 0, hot = false, way = [0, 0], rope, slid = 0, stretched = 0, tried = 0, pulled = false;
  const loose = () => kind === 0 && hot;
  function fresh() { [way, slid, stretched, tried, pulled] = [[0, 0], 0, 0, 0, false]; rope = Array.from({ length: BEADS }, (_, c) => home(MINE, c)); }
  fresh();
  /** How far the marked end goes along with a finger that is at way from its home. The harder the pull, the less each bit adds. */
  const given = () => { const { gives } = KINDS[kind], l = Math.hypot(...way); return l ? way.map((v) => v / l * gives * (1 - Math.exp(-l / gives))) : [0, 0]; };
  /** Where a bead is. A net is stretched as a whole: the nearer to the finger, the further, and its chains get straighter. */
  function place(r, c) {
    if (loose()) return r === MINE ? rope[c] : home(r, c);
    const [dx, dy] = given(), k = c / (BEADS - 1), near = 1 - Math.abs(r - MINE) * 0.13, [x, y] = slid && r === MINE ? rope[c] : home(r, c), line = 44 + r * 41, tight = Math.max(0, dx) / 105;
    return [x + dx * k * near, line + (y - line) * (1 - 0.6 * tight * k) + (dy * k * near) - (line - 126) * 0.3 * tight * k];
  }
  // Where a chain comes near the one below it. Links are only there: two for each pair of chains, not so short that they are hidden, or all there is room for.
  const near = Array.from({ length: ROWS - 1 }, (_, r) => Array.from({ length: BEADS }, (_, c) => [r, c]).filter(([, c]) => home(r + 1, c)[1] - home(r, c)[1] < 34));
  const LINKS = [[], near.flatMap((all) => { const seen = all.filter(([r, c]) => home(r + 1, c)[1] - home(r, c)[1] > 18); return [seen[0], seen.at(-1)]; }), near.flat()];
  /** The beads that are tied to the one below. */
  const links = () => LINKS[kind];
  /** A chain that nothing ties follows its end, each bead behind the one before. */
  function follow(x, y) {
    rope[BEADS - 1] = [limit(x, 60, 346), limit(y, 14, 236)];
    for (let c = BEADS - 2; c >= 0; c--) {
      const [a, b] = rope[c + 1], [u, v] = rope[c], l = Math.hypot(u - a, v - b) || 1, long = Math.hypot(home(MINE, c)[0] - home(MINE, c + 1)[0], home(MINE, c)[1] - home(MINE, c + 1)[1]);
      if (l > long) rope[c] = [a + (u - a) / l * long, b + (v - b) / l * long];
    }
    slid = Math.max(slid, rope[0][0] - LEFT, 0.01); // more than 0: it was moved
  }
  function settle() {
    if (stage.held || !pulled) return;
    pulled = false;
    if (!loose()) way = [0, 0];
  }
  const end = () => place(MINE, BEADS - 1);
  /** Where the marked end is when nothing pulls. A chain that slid and then got cold stays where it is. */
  const rests = () => (slid ? rope[BEADS - 1] : last);

  const svg = stage.svg(360, 252, 'Five long chains side by side, and a point at the end of the middle one to pull it');
  const ties = svg.add('path', { class: 'c heavy', style: 'stroke-width:5' }), chains = svg.group(), mine = svg.group(), pull = svg.arrow('e bold');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const curve = (g, r, color) => {
    const all = Array.from({ length: BEADS }, (_, c) => place(r, c).map((v) => round(v, 1)));
    g.add('path', { d: `M${all.map((p) => p.join(' ')).join('L')}`, class: `${color} heavy` });
    for (const [x, y] of all) g.add('circle', { cx: x, cy: y, r: 5.5, class: `${color} dot`, style: 'stroke-width:1.5' });
  };
  function draw() {
    settle();
    chains.clear();
    mine.clear();
    for (let r = 0; r < ROWS; r++) curve(r === MINE ? mine : chains, r, r === MINE ? 'b' : 'a');
    svg.set(ties, { d: links().map(([r, c]) => `M${place(r, c).map((v) => round(v, 1)).join(' ')}L${place(r + 1, c).map((v) => round(v, 1)).join(' ')}`).join('') || 'M0 0' });
    svg.show(ties, kind > 0);
    const [x, y] = end(), l = Math.hypot(...way);
    // What the finger pulls and the chain doesn't give.
    if (!loose() && l > 24 && (x < 320 || way[0] < 0)) { const k = Math.min(l, 90) / l; pull.to(x + way[0] / l * 17, y + way[1] / l * 17, limit(x + way[0] * k, 8, 352), y + way[1] * k); } else pull.show(false);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  function take(x, y) {
    pulled = true;
    if (loose()) { follow(x, y); return; }
    // A handle gives the end's place plus the finger's way since it went down, which was at rest then.
    way = [x - rests()[0], y - rests()[1]];
    const l = Math.hypot(...way);
    if (kind === 1) stretched = Math.max(stretched, given()[0]);
    if (hot) tried = Math.max(tried, l);
  }
  stage.drawn(draw);
  stage.handle({
    at: end, to: take,
    axes: [{ label: 'Pull at the end of the chain', min: 0, max: 100, step: 25, get: () => (loose() ? limit(rope[BEADS - 1][0] - last[0], 0, 100) : 0), set: (v) => { const [x, y] = loose() ? last : rests(); take(x + v * 1.1, y); }, say: (v) => (v ? 'pulled' : 'not pulled') }],
  });
  stage.numbers(() => `Like ${KINDS[kind].like} | ${slid > 20 ? (hot ? 'the chain slides out' : 'cold, it keeps its new shape') : loose() ? 'the chains can slide' : kind === 1 ? 'it stretches and goes back' : kind === 2 ? 'the net holds' : 'the chains hold on to each other'}`);
  stage.choice({ label: 'Links between the chains', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { kind = v; fresh(); } });
  stage.choice({ label: 'Temperature', options: ['Cold, 20 °C', 'Hot, 150 °C'], get: () => Number(hot), set: (v) => { hot = Boolean(v); if (slid) way = [0, 0]; else fresh(); } });
  const go = (k, h, far) => () => { [kind, hot] = [k, h]; fresh(); take(last[0] + far, last[1]); stage.update(); };
  const film = (k, h, far) => async (f) => {
    if (kind !== k) await f.set(1, k);
    if (hot !== h) await f.set(2, Number(h));
    await f.move(end(), [last[0] + far, last[1] - 6], 1.4);
    await f.wait(0.8);
  };
  return {
    checks: { slide: () => loose() && !stage.held && slid > 45, rubber: () => kind === 1 && !stage.held && stretched > 55, net: () => kind === 2 && hot && !stage.held && tried > 60 },
    solve: { slide: go(0, true, 105), rubber: go(1, false, 100), net: go(2, true, 100) },
    film: { slide: film(0, true, 108), rubber: film(1, false, 104), net: film(2, true, 104) },
  };
});
