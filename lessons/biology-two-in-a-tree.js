// Two kinds of birds in one tree: a finger pulls the height at which each looks for insects, then years pass. Where both
// want the same, the one that is a little better at it stays.
visual('biology-two-in-a-tree', (stage) => {
  const WIDE = 5, HIGH = 15, TOP = 18, GROUND = 286, X = 180, M = (GROUND - TOP) / HIGH, Y = (m) => GROUND - m * M;
  // most: how many pairs the tree feeds of this kind when it is alone in its zone.
  const KINDS = [{ name: 'Yellow', color: 'b', at: 9, pairs: 10, most: 20, x: 32, side: -1 }, { name: 'Blue', color: 'a', at: 5.5, pairs: 10, most: 16, x: 328, side: 1 }];
  const [A, B] = KINDS;
  let years = 0; // since the last change

  /** The part of its zone that each shares with the other, 0 to 1. */
  const shared = () => Math.max(0, 1 - Math.abs(A.at - B.at) / WIDE);
  /** Competition (Lotka and Volterra): a pair of the other kind counts as much as the part that is shared. */
  function pass(count) {
    for (let i = 0; i < count * 20; i++) {
      const o = shared(), [a, b] = [A.pairs, B.pairs];
      A.pairs += 0.04 * a * (1 - (a + o * b) / A.most);
      B.pairs += 0.04 * b * (1 - (b + o * a) / B.most);
    }
    for (const k of KINDS) if (k.pairs < 0.5) k.pairs = 0;
    years += count;
  }
  const again = () => { A.pairs = B.pairs = 10; years = 0; };
  const pairs = (k) => Math.round(k.pairs), move = (k, m) => { const v = snap(limit(m, 2.5, 12.5), 0.5); if (v !== k.at) { k.at = v; years = 0; } };

  const svg = stage.svg(360, 306, 'A spruce with two zones, one for the yellow birds and one for the blue ones');
  const half = (m) => 14 + 108 * (1 - m / HIGH); // how wide the tree is at a height, from its middle
  let edge = '';
  for (let i = 0; i < 8; i++) { const m = 1 + i * 1.72; edge += `L${round(half(m) + 6, 1)} ${round(Y(m) - Y(0), 1)}L${round(half(m + 1.72) - 2, 1)} ${round(Y(m + 1.5) - Y(0), 1)}`; }
  svg.add('path', { d: `M${X - 8} ${Y(1.4)}V${GROUND}H${X + 8}V${Y(1.4)}Z`, class: 'f area' });
  for (const s of [1, -1]) svg.add('path', { d: `M0 ${Y(1) - GROUND}${edge}L0 ${TOP - 10 - GROUND}Z`, class: 'd area plain', transform: `translate(${X} ${GROUND}) scale(${s} 1)` });
  svg.add('path', { d: `M6 ${GROUND}H354`, class: 'axis' });
  const zones = KINDS.map(({ color, x }) => ({
    band: svg.add('rect', { x: 62, width: 236, height: WIDE * M, rx: 12, class: `${color} area` }), stem: svg.add('path', { class: `${color} bold` }),
    halo: svg.add('circle', { cx: x, r: 14, class: `${color} halo` }), grip: svg.add('circle', { cx: x, r: 8, class: `${color} grip` }),
  }));
  const birds = svg.group(), names = KINDS.map(({ x, color, side }) => [0, 1].map((i) => svg.add('text', { x: side < 0 ? 4 : 356, class: `${color} ${i ? '' : 'strong'} ${side < 0 ? '' : 'end'}` })));

  function draw() {
    birds.clear();
    KINDS.forEach((k, i) => {
      const y = Y(k.at), { band, stem, halo, grip } = zones[i], in_ = k.side < 0 ? 62 : 298;
      svg.set(band, { y: y - WIDE * M / 2 });
      svg.set(stem, { d: `M${k.x + 14 * -k.side} ${y}H${in_}` });
      svg.set(halo, { cy: y });
      svg.set(grip, { cy: y });
      svg.set(names[i][0], { y: y + 32 }, k.name);
      svg.set(names[i][1], { y: y + 48 }, pairs(k) ? `${pairs(k)} ${pairs(k) === 1 ? 'pair' : 'pairs'}` : 'gone');
      // A small bird for each pair, on its own side of the tree, spread over the zone in rows.
      for (let n = 0; n < pairs(k); n++) {
        const row = n % 5, m = k.at + (row - 2) * 0.94, x = X + k.side * (16 + 20 * (Math.floor(n / 5) + (row % 2) * 0.5)), by = Y(m);
        birds.add('path', { d: `M${x - 6} ${by + 1}C${x - 3} ${by - 5} ${x + 3} ${by - 5} ${x + 5} ${by - 1}L${x + 8} ${by}L${x + 4} ${by + 2}C${x + 1} ${by + 5} ${x - 3} ${by + 5} ${x - 6} ${by + 1}L${x - 10} ${by + 3}Z`, class: k.color, style: 'fill:color-mix(in srgb, var(--c) 75%, var(--card));stroke:var(--card);stroke-width:1' });
      }
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `They share **${round(shared() * 100, 0)}%** of their zones | ${years} ${years === 0 ? 'years so far' : 'years later'}`);
  for (const k of KINDS) {
    stage.handle({
      way: 'upright', at: () => [k.x, Y(k.at)], to: (x, y) => move(k, (GROUND - y) / M),
      axes: [{ label: `${k.name} birds: height of their zone`, min: 2.5, max: 12.5, step: 0.5, get: () => k.at, set: (v) => move(k, v), say: (v) => `${say(v)} m` }],
    });
  }
  stage.buttons([['10 years pass', () => pass(10)], ['Start again', again]]);
  const go = (a, b, count) => () => { again(); move(A, a); move(B, b); pass(count); stage.update(); };
  const film = (a, b, times) => async (f) => { await f.press('Start again', 0.3); await f.set(0, a); await f.set(1, b); for (let i = 0; i < times; i++) await f.press('10 years pass', 0.4); };
  return {
    checks: { gone: () => shared() === 1 && (!pairs(A) || !pairs(B)), both: () => years >= 30 && pairs(A) > 0 && pairs(B) > 0, most: () => pairs(A) + pairs(B) === 36 },
    solve: { gone: go(7.5, 7.5, 30), both: go(9, 6, 30), most: go(11, 5, 30) },
    film: { gone: film(7.5, 7.5, 3), both: film(9, 6, 3), most: film(11, 5, 2) },
  };
});
