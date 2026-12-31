// PCR: a finger is the machine that warms and cools a tube. Hot, the two strands of DNA come apart; cool, primers sit down;
// warm, an enzyme builds the missing half. Each round doubles the number.
visual('biology-copy-cycles', (stage) => {
  const APART = 93, SIT = 58, BUILD = 72, MOST = 8;
  // A molecule is two strands, the upper and the lower one. A strand is old (from the start) or not.
  let whole = [[true, true]], single = null, primed = false, built = 0, rounds = 0, heat = 45;

  /** The tube gets as warm as this: what happens on the way there, in its order. */
  function warm(to) {
    heat = to;
    if (single && to <= SIT) primed = true;
    if (primed) {
      built = Math.max(built, limit((to - SIT - 2) / (BUILD - SIT - 2), 0, 1));
      if (built === 1) {
        const all = single.map(({ up, old }) => (up ? [old, false] : [false, old]));
        // No more than eight have room. The first and the last ones have the strands from the start.
        whole = all.length > MOST ? [...all.slice(0, MOST / 2), ...all.slice(-MOST / 2)] : all;
        [single, primed, built] = [null, false, 0];
        rounds++;
      }
    }
    if (!single && to >= APART) single = whole.flatMap(([a, b]) => [{ up: true, old: a }, { up: false, old: b }]);
  }

  const W = 360, H = 320, TUBE = 30, LEFT = 128, RIGHT = 350, PRIMER = 46, TOP = 8, TALL = 304;
  const yOf = (t) => 296 - (t - 40) / 60 * 276, tAt = (y) => 40 + (296 - y) / 276 * 60;
  const svg = stage.svg(W, H, 'A thermometer that a finger moves, and beside it the pieces of DNA in the tube');
  svg.add('path', { d: `M${TUBE} ${yOf(100)}V${yOf(40)}`, class: 'grid', style: 'stroke-width:12' });
  const filled = svg.add('path', { class: 'c', style: 'stroke-width:12' });
  for (const [t, words] of [[95, 'comes apart'], [72, 'enzyme builds'], [55, 'primers sit']]) {
    svg.add('path', { d: `M${TUBE + 10} ${yOf(t)}h8`, class: 'f bold' });
    svg.add('text', { x: TUBE + 24, y: yOf(t) + 5, class: 'strong' }, `${t} °C`);
    words.split(' ').forEach((w, i) => svg.add('text', { x: TUBE + 24, y: yOf(t) + 21 + i * 15 }, w));
  }
  const halo = svg.add('circle', { cx: TUBE, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: TUBE, r: 8, class: 'c grip' });
  const all = svg.group();

  /** A strand from x1 to x2 at y, with its bases toward the partner: side is 1 for down and -1 for up. */
  function strand(x1, x2, y, side, tooth, className) {
    if (x2 - x1 < 1) return;
    let d = `M${round(x1, 1)} ${round(y, 1)}H${round(x2, 1)}`;
    for (let x = LEFT + 6; x < RIGHT; x += 11) if (x > x1 && x < x2) d += `M${x} ${round(y, 1)}v${round(side * tooth, 1)}`;
    all.add('path', { d, class: className, style: `stroke-width:${tooth > 6 ? 3 : 2.2}` });
  }
  function draw() {
    all.clear();
    svg.set(filled, { d: `M${TUBE} ${yOf(heat)}V${yOf(40)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: yOf(heat) });
    const count = single ? single.length : whole.length, slot = TALL / count, gap = Math.min(10, slot * 0.3), middle = (i) => TOP + slot * (i + 0.5);
    if (!single) {
      // The hotter, the further the two strands are from each other.
      const open = limit((heat - 80) / (APART - 80), 0, 1), far = gap + open * (slot / 4 - gap);
      whole.forEach(([a, b], i) => {
        strand(LEFT, RIGHT, middle(i) - far, 1, gap - 1, a ? 'a' : 'd');
        strand(LEFT, RIGHT, middle(i) + far, -1, gap - 1, b ? 'a' : 'd');
      });
      return;
    }
    const near = primed ? 1 : limit((78 - heat) / (78 - SIT), 0, 1);
    single.forEach(({ up, old }, i) => {
      const s = up ? 1 : -1, y = middle(i) - s * gap * near, there = middle(i) + s * gap;
      strand(LEFT, RIGHT, y, s, gap - 1, old ? 'a' : 'd');
      // The primer sits at one end of the upper strand and at the other end of the lower one, and the enzyme goes on from it.
      const loose = 1 - near, x = (up ? RIGHT - PRIMER : LEFT) + s * loose * -34, long = built * (RIGHT - LEFT - PRIMER);
      strand(x, x + PRIMER, there + s * loose * 5, -s, gap - 1, 'b');
      if (built > 0) {
        const end = up ? RIGHT - PRIMER - long : LEFT + PRIMER + long;
        strand(Math.min(end, up ? RIGHT - PRIMER : LEFT + PRIMER), Math.max(end, up ? RIGHT - PRIMER : LEFT + PRIMER), there, -s, gap - 1, 'd');
        all.add('circle', { cx: end, cy: middle(i), r: Math.min(13, slot * 0.4), class: 'e area' });
      }
    });
  }
  const copies = () => 2 ** rounds;
  stage.drawn(draw);
  stage.numbers(() => `**${say(heat, 0)} °C** | Rounds: **${rounds}** | Pieces: **${copies()}**${copies() > MOST ? `, ${MOST} are shown` : ''}`);
  stage.handle({
    at: () => [TUBE, yOf(heat)], way: 'upright', to: (_, y) => warm(limit(tAt(y), 40, 100)),
    axes: [{ label: 'How warm the tube is', min: 40, max: 100, step: 1, get: () => heat, set: (v) => warm(limit(v, 40, 100)), say: (v) => `${say(v, 0)} °C` }],
  });
  stage.buttons([['Start again', () => { [whole, single, primed, built, rounds, heat] = [[[true, true]], null, false, 0, 0, 45]; }]]);
  const go = (...list) => () => { list.forEach(warm); stage.update(); };
  const film = (...list) => async (f) => { for (const t of list) await f.set(0, t); };
  return {
    checks: { apart: () => single !== null, twice: () => rounds >= 1, eight: () => rounds >= 3 },
    solve: { apart: go(95), twice: go(55, 72), eight: go(95, 55, 72, 95, 55, 72) },
    film: { apart: film(95), twice: film(55, 72), eight: film(95, 55, 72, 95, 55, 72) },
  };
});
