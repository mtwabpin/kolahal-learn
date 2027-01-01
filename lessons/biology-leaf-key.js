// A key: a question with two answers, then the next one, until one name is left. The finger pulls the leaf to an answer.
visual('biology-leaf-key', (stage) => {
  // Each place in the key has a question and two ways on: to another question, or to a name.
  const KEY = {
    start: ['Needles, or a flat leaf?', ['Needles', 'needles'], ['Flat', 'flat']],
    needles: ['How do the needles grow?', ['One by one', 'Spruce'], ['In pairs', 'Pine']],
    flat: ['One blade, or several leaflets?', ['Several leaflets', 'leaflets'], ['One blade', 'blade']],
    leaflets: ['Where are the leaflets?', ['All from one point', 'Horse chestnut'], ['In two rows', 'Ash']],
    blade: ['Are there deep bays in the edge?', ['Deep bays', 'bays'], ['No bays', 'edge']],
    bays: ['What are the lobes like?', ['Round', 'Oak'], ['Pointed', 'Maple']],
    edge: ['What is the edge like?', ['With teeth', 'Birch'], ['Smooth', 'Beech']],
  };
  const KINDS = ['Spruce', 'Pine', 'Horse chestnut', 'Ash', 'Oak', 'Maple', 'Birch', 'Beech'], MINE = ['Birch', 'Horse chestnut', 'Pine', 'Oak'];
  const X = 180, Y = 112, FAR = 62;
  let leaf = 0, way = [], dx = 0;

  /** Where these answers lead: a question or a name. */
  const at = (answers) => answers.reduce((place, a) => KEY[place][1 + a][1], 'start');
  const left = (place) => (KEY[place] ? [...left(KEY[place][1][1]), ...left(KEY[place][2][1])] : [place]);

  // ---- The leaves: about 100 high, with the middle at 0 ----
  const line = (list) => `M${list.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L')}`;
  /** An outline from its right half. */
  const both = (side) => `${line([...side, ...side.map(([x, y]) => [-x, y]).reverse()])}Z`;
  /** A blade from its half width w(t), t from 0 at the stalk to 1 at the tip. */
  const blade = (w, n = 30) => {
    const side = Array.from({ length: n + 1 }, (_, i) => [w(i / n, i), 38 - 88 * i / n]);
    return both(side);
  };
  /** The right half of a blade with round lobes: each goes from the last bay to [x, y, how far out its curve is pulled]. */
  const lobes = ([first, ...rest]) => rest.reduce((list, [x, y, out]) => {
    const [x0, y0] = list.at(-1), c = (t, a, b, d, e) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + e * t ** 3;
    return [...list, ...Array.from({ length: 8 }, (_, i) => [c((i + 1) / 8, x0, out, out, x), c((i + 1) / 8, y0, y0 + 2, y - 2, y)])];
  }, [first]);
  const turned = (x, y, a, long, wide) => { // a leaflet from x, y in the direction a
    const p = (l, s) => `${round(x + Math.sin(a) * l + Math.cos(a) * s, 1)} ${round(y - Math.cos(a) * l + Math.sin(a) * s, 1)}`;
    return `M${p(0, 0)}C${p(long * 0.45, wide)} ${p(long * 0.9, wide)} ${p(long, 0)}C${p(long * 0.9, -wide)} ${p(long * 0.45, -wide)} ${p(0, 0)}Z`;
  };
  const SHAPES = {
    Birch: { fill: blade((t, i) => (t < 0.28 ? 34 * (t / 0.28) ** 0.6 : 34 * ((1 - t) / 0.72) ** 1.15) * (i % 2 ? 0.84 : 1.06)), veins: 'M0 50V-46M0 18L22 4M0 18L-22 4M0 0L17 -14M0 0L-17 -14M0 -18L10 -29M0 -18L-10 -29' },
    Beech: { fill: blade((t) => 30 * Math.sin(Math.PI * t ** 0.85) ** 0.8), veins: 'M0 50V-46M0 22L21 8M0 22L-21 8M0 4L24 -12M0 4L-24 -12M0 -14L18 -29M0 -14L-18 -29' },
    Oak: { fill: both(lobes([[0, 38], [5, 31, 7], [9, 15, 25], [12, -4, 39], [11, -24, 43], [0, -50, 27]])), veins: 'M0 50V-42M0 26L13 20M0 26L-13 20M0 10L23 1M0 10L-23 1M0 -7L25 -18M0 -7L-25 -18' },
    Maple: { fill: both([[0, 34], [14, 38], [30, 30], [25, 22], [47, 10], [38, 2], [52, -18], [36, -15], [33, -24], [17, -8], [21, -30], [12, -29], [0, -52]]), veins: 'M0 52V-40M0 34L38 -8M0 34L-38 -8M0 34L32 16M0 34L-32 16' },
    'Horse chestnut': { fill: [-1.9, -1.25, -0.62, 0, 0.62, 1.25, 1.9].map((a) => turned(0, 14, a, 58 - 9 * Math.abs(a), 12)).join(''), veins: 'M0 52V14' },
    Ash: { fill: [26, 6, -14].map((y) => turned(0, y, 1.05, 38, 8) + turned(0, y, -1.05, 38, 8)).join('') + turned(0, -18, 0, 34, 9), veins: 'M0 52V-20' },
    Spruce: { needles: Array.from({ length: 15 }, (_, i) => { const y = 38 - 5.6 * i; return `M0 ${y}L16 ${y - 11}M0 ${y - 2.5}L-16 ${y - 13.5}`; }).join('') + 'M0 -44V-54', veins: 'M0 52V-44' },
    Pine: { needles: Array.from({ length: 5 }, (_, i) => { const y = 36 - 15 * i; return `M0 ${y}L34 ${y - 22}M0 ${y}L26 ${y - 31}M0 ${y - 7}L-34 ${y - 29}M0 ${y - 7}L-26 ${y - 38}`; }).join(''), veins: 'M0 52V-34' },
  };
  function plant(g, kind, big) {
    const { fill, veins, needles } = SHAPES[kind];
    g.add('path', { d: veins, class: needles ? 'b' : 'd', style: `stroke-width:${needles ? (big ? 4 : 6) : big ? 2 : 4}` });
    if (needles) g.add('path', { d: needles, class: 'd', style: `stroke-width:${big ? 2 : 4}` });
    if (fill) { g.add('path', { d: fill, class: 'd area', style: `stroke-width:${big ? 2 : 4}` }); if (big) g.add('path', { d: veins, class: 'd' }); }
  }

  const svg = stage.svg(360, 308, 'A leaf between two answers, and the eight kinds that the key knows');
  const ask = svg.add('text', { x: X, y: 16, class: 'middle strong' });
  const boxes = [4, 264].map((x) => ({ box: svg.add('rect', { x, y: 40, width: 92, height: 146, rx: 20 }), words: [0, 1].map(() => svg.add('text', { x: x + 46, class: 'middle', style: 'stroke:none;fill:var(--text)' })) }));
  const small = KINDS.map((kind, i) => {
    const x = 3 + 90 * (i % 4), y = 206 + 52 * Math.floor(i / 4), g = svg.group();
    const box = g.add('rect', { x, y, width: 84, height: 46, rx: 12, class: 'd' });
    const pic = g.group({ transform: `translate(${x + 19} ${y + 23}) scale(.31)` });
    plant(pic, kind, false);
    const words = kind === 'Horse chestnut' ? ['Horse', 'chestn.'] : [kind];
    words.forEach((w, k) => g.add('text', { x: x + 38, y: y + 27.5 + (words.length > 1 ? 14 * k - 7 : 0), style: 'stroke:none;fill:var(--text);font-size:12.5px' }, w));
    return { g, box };
  });
  const mine = MINE.map((kind) => { const g = svg.group(); plant(g.group({ transform: 'scale(1.35)' }), kind, true); return g; });
  const arrows = [-1, 1].map((s) => svg.add('path', { d: `M${X + s * 76} ${Y - 7}l${s * 6} 7l${-s * 6} 7`, class: 'e bold' }));

  function draw() {
    if (!stage.held && dx) { const a = dx > 0 ? 1 : 0; if (Math.abs(dx) > FAR && KEY[at(way)]) way = [...way, a]; dx = 0; }
    const place = at(way), q = KEY[place], rest = left(place);
    svg.set(ask, {}, q ? q[0] : `The key says: ${place.toLowerCase()}`);
    boxes.forEach(({ box, words }, i) => {
      svg.show(box, q);
      svg.show(arrows[i], q && !dx);
      const on = (i ? dx : -dx) > FAR, text = q ? q[1 + i][0].split(' ') : [];
      svg.set(box, { class: 'e', style: `stroke-width:${on ? 3 : 1};fill:color-mix(in srgb, var(--c) ${on ? 30 : 10}%, var(--card))` });
      // In two lines where it has more than one word.
      const half = text.length > 2 ? [text.slice(0, 2).join(' '), text.slice(2).join(' ')] : text;
      words.forEach((w, k) => svg.set(w, { y: 117 + (half.length > 1 ? 16 * k - 8 : 0) }, half[k] ?? ''));
    });
    mine.forEach((g, i) => { svg.show(g, i === leaf); svg.set(g.root, { transform: `translate(${X + dx} ${Y})` }); });
    KINDS.forEach((kind, i) => {
      const on = rest.includes(kind);
      svg.set(small[i].g.root, { opacity: on ? 1 : 0.28 });
      svg.set(small[i].box, { class: on ? 'd' : 'f dashed', style: `stroke-width:${on && !q ? 3 : 1}` });
    });
    grip?.show(Boolean(q));
  }
  let grip = null;
  stage.drawn(draw);
  const answer = (a) => { if (KEY[at(way)]) way = [...way, a]; };
  grip = stage.handle({
    way: 'sideways', at: () => [X + dx, Y], to: (x) => { dx = limit(x - X, -130, 130); },
    axes: [{ label: 'Pull the leaf to an answer', min: -1, max: 1, step: 1, get: () => 0, set: (v) => { if (v) answer(v > 0 ? 1 : 0); }, say: () => `${KEY[at(way)]?.[0] ?? at(way)}` }],
  });
  stage.numbers(() => {
    const place = at(way), n = left(place).length;
    if (KEY[place]) return `${way.length ? `${way.length} answered` : 'Nothing answered yet'} | **${n}** kinds are left`;
    return place === MINE[leaf] ? `**${place}** | the small picture fits your leaf` : `**${place}** | but the small picture doesn't fit your leaf`;
  });
  stage.choice({ label: 'Which leaf', options: MINE.map((_, i) => `Leaf ${i + 1}`), get: () => leaf, set: (i) => { leaf = i; way = []; } });
  stage.buttons([['One step back', () => { way = way.slice(0, -1); }], ['From the start', () => { way = []; }]]);

  const RIGHT = [[1, 1, 1, 0], [1, 0, 0], [0, 1], [1, 1, 0, 0]], WRONG = [1, 1, 1, 1];
  const done = () => !KEY[at(way)], go = (i, answers) => () => { leaf = i; way = [...answers]; stage.update(); };
  const film = (i, answers) => async (f) => {
    await f.set(1, i);
    if (way.length) await f.press('From the start', 0.4);
    for (const a of answers) { await f.move([X, Y], [X + (a ? 110 : -110), Y], 0.7); await f.wait(0.7); }
  };
  return {
    checks: { first: () => leaf === 0 && at(way) === MINE[0], second: () => leaf === 1 && at(way) === MINE[1], wrong: () => done() && at(way) !== MINE[leaf] },
    solve: { first: go(0, RIGHT[0]), second: go(1, RIGHT[1]), wrong: go(0, WRONG) },
    film: { first: film(0, RIGHT[0]), second: film(1, RIGHT[1]), wrong: film(0, WRONG) },
  };
});
