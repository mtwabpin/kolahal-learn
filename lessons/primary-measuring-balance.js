// A balance with two pans. Weights are pulled onto the right one until it is level with the thing on the left.
visual('primary-measuring-balance', (stage) => {
  const MID = 174, ARM = 90, BEAM = 40, PAN = 174, SHELF = 314, BOX = 58, SIDE = 58;
  const THINGS = [['Flour', 1000], ['Melon', 1300], ['Book', 700]];
  const WEIGHTS = [[1000, '1 kg', 'd'], [500, '500 g', 'a'], [200, '200 g', 'b'], [200, '200 g', 'b'], [100, '100 g', 'c']];
  let thing = 0, pan = [], finger = null, angle = 0; // pan: the weights on it, in the order they came; finger: { i, x, y }, the one that is held
  const sum = () => pan.reduce((s, i) => s + WEIGHTS[i][0], 0), left = () => THINGS[thing][1];
  const target = () => limit((sum() - left()) / 30, -10, 10);
  const end = (side) => [MID + side * ARM * Math.cos(angle * TAU / 360), side * ARM * Math.sin(angle * TAU / 360)];
  /** Where the middle of a weight is: in the finger, on the pan (three side by side, the others on top), or on the shelf. */
  function place(i) {
    if (finger?.i === i) return [finger.x, finger.y];
    const k = pan.indexOf(i);
    if (k < 0) return [38 + i * 71, SHELF - BOX / 2];
    const [x, dy] = end(1), row = Math.floor(k / 3), many = Math.min(3, pan.length - row * 3);
    return [x + (k % 3 - (many - 1) / 2) * SIDE, PAN + dy - BOX / 2 - row * (BOX + 1)];
  }
  /** Lifts a weight off, or puts it where it was let go. */
  function lift(i, x, y) {
    pan = pan.filter((k) => k !== i);
    finger = { i, x: limit(x, 30, 330), y: limit(y, BOX / 2, SHELF - BOX / 2) };
  }
  function drop() {
    const { i, x, y } = finger;
    finger = null;
    if (x > 150 && y < 236) pan.push(i);
  }

  const svg = stage.svg(360, 322, 'A balance with two pans, and five weights on a shelf');
  svg.add('path', { d: `M${MID} ${BEAM}V234M${MID - 34} 238Q${MID - 34} 226 ${MID} 226T${MID + 34} 238Z`, class: 'f heavy' });
  svg.add('path', { d: `M8 ${SHELF + 2}H352`, class: 'axis bold' });
  const beam = svg.add('path', { class: 'f heavy' }), strings = svg.add('path', { class: 'f' }), pans = svg.add('path', { class: 'f heavy' });
  svg.add('circle', { cx: MID, cy: BEAM, r: 7, class: 'e dot' });
  const shown = THINGS.map(() => svg.group()), name = svg.add('text', { class: 'strong middle', y: 0 });
  // Flour: a bag. Melon: a ball with stripes. Book: a thick one. Each stands on y = 0.
  shown[0].add('path', { d: 'M-34 0V-76L-27 -86H27L34 -76V0Z', class: 'f area bold' });
  shown[0].add('path', { d: 'M-34 -74H34', class: 'f' });
  shown[1].add('circle', { cy: -42, r: 42, class: 'd area bold' });
  shown[1].add('path', { d: 'M0 -84C-34 -60 -34 -24 0 0M0 -84C34 -60 34 -24 0 0', class: 'd bold' });
  shown[2].add('path', { d: 'M-46 -34H46V0H-46ZM-46 -26H38V-8H-46', class: 'c area bold' });
  const boxes = WEIGHTS.map(([, words, color]) => {
    const g = svg.group();
    g.add('rect', { x: -28, y: -BOX / 2 + 1, width: 56, height: BOX - 2, rx: 9, class: `${color} solid`, style: 'stroke:var(--card);stroke-width:2' });
    g.add('text', { y: 5, class: 'middle on' }, words);
    return g;
  });
  function draw() {
    if (finger && !stage.held) drop();
    if (angle !== target()) { if (stage.calm) angle = target(); else if (!swing.on) swing.go(); }
    const [[x1, d1], [x2, d2]] = [end(-1), end(1)], a = PAN + d1, b = PAN + d2;
    svg.set(beam, { d: `M${x1} ${BEAM + d1}L${x2} ${BEAM + d2}` });
    svg.set(strings, { d: `M${x1 - 66} ${a}L${x1} ${BEAM + d1}L${x1 + 66} ${a}M${x2 - 84} ${b}L${x2} ${BEAM + d2}L${x2 + 84} ${b}` });
    svg.set(pans, { d: `M${x1 - 70} ${a + 2}H${x1 + 70}M${x2 - 88} ${b + 2}H${x2 + 88}` });
    shown.forEach((g, i) => { svg.show(g, i === thing); svg.set(g.root, { transform: `translate(${x1} ${a})` }); });
    svg.set(name, { x: x1, y: a + [-32, -36, 22][thing] }, THINGS[thing][0]);
    boxes.forEach((g, i) => svg.set(g.root, { transform: `translate(${place(i).map((v) => round(v, 1)).join(' ')})` }));
  }
  const swing = stage.motion((s) => {
    angle += (target() - angle) * Math.min(1, s * 6);
    if (Math.abs(target() - angle) < 0.05) { angle = target(); swing.rest(); }
    stage.update(); // the weights on the pan are held where they are seen
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => {
    const list = pan.map((i) => WEIGHTS[i]).sort((a, b) => b[0] - a[0]);
    return `Right side: ${list.length > 1 ? `${list.map(([g, , c]) => `[${c}:${g}]`).join(' + ')} = ` : ''}**${sum()} g**`;
  });
  WEIGHTS.forEach(([, words], i) => stage.handle({
    at: () => place(i), to: (x, y) => lift(i, x, y),
    axes: [{ label: `The weight of ${words}`, min: 0, max: 1, step: 1, get: () => (pan.includes(i) ? 1 : 0), set: (v) => { finger = null; pan = pan.filter((k) => k !== i); if (v >= 0.5) pan.push(i); }, say: (v) => (v ? 'on the balance' : 'on the shelf') }],
  }));
  stage.choice({ label: 'What is weighed', options: THINGS.map(([n]) => n), get: () => thing, set: (i) => { thing = i; } });
  const level = () => !finger && sum() === left();
  const set = (t, list) => () => { thing = t; pan = [...list]; finger = null; stage.update(); };
  /** The film pulls one weight after another, as a finger does. */
  const pull = async (film, off, on) => {
    for (const i of off) await film.move(place(i), [38 + i * 71, SHELF - BOX / 2 - 8], 0.9);
    for (const i of on) await film.move(place(i), [MID + ARM, 134], 0.8);
    await film.wait(0.4);
  };
  return {
    checks: { kilo: () => level() && thing === 0 && pan.includes(0), grams: () => level() && thing === 0 && !pan.includes(0), melon: () => level() && thing === 1 },
    solve: { kilo: set(0, [0]), grams: set(0, [1, 2, 3, 4]), melon: set(1, [0, 2, 4]) },
    film: {
      kilo: (film) => pull(film, [], [0]),
      grams: (film) => pull(film, [0], [1, 2, 3, 4]),
      melon: async (film) => { await film.set(5, 1); await pull(film, [1, 3], [0]); },
    },
  };
});
