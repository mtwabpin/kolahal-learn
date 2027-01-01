// Three passwords that are pulled longer: letters, all signs, whole words. Under each the time to try every one of its length and kind, on one scale.
visual('programming-safe-length', (stage) => {
  const W = 360, H = 318, LEFT = 14, FULL = 288, RATE = 1e10, YEAR = 31557600;
  // some: how many there are to choose from for each piece. one: what one piece is called. The pieces are examples picked at random.
  const ROWS = [
    { name: 'Small letters', color: 'a', some: 26, min: 4, max: 18, n: 8, one: 'letter', text: [...'kqzvtmbexwrnhdpjya'] },
    { name: 'All keys of a keyboard', color: 'b', some: 94, min: 4, max: 18, n: 8, one: 'sign', text: [...'R7#qz&K2m!Vx9%bT4?'] },
    { name: 'Random words', color: 'd', some: 7776, min: 1, max: 6, n: 2, one: 'word', text: ['lemon', 'stair', 'cloud', 'piano', 'tiger', 'cabin'] },
  ];
  const Y = (i) => 24 + i * 92, seconds = (r, n = r.n) => r.some ** n / RATE;
  /** A time in words, with two digits at most: nobody needs more here. */
  function words(s) {
    if (s < 1) return 'under 1 second';
    if (s > 4.4e17) return 'longer than the universe is old';
    const [size, unit] = [[1e9 * YEAR, 'billion year'], [1e6 * YEAR, 'million year'], [YEAR, 'year'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']].find(([v]) => s >= v);
    const v = s / size, two = v < 10 ? Math.round(v) : Number(v.toPrecision(2));
    return `≈ ${(two < 1e4 ? String(two) : String(two).replace(/\B(?=(\d{3})+$)/g, ' '))} ${unit}${two === 1 ? '' : 's'}`;
  }
  // The scale: each step to the right is the same number of times as long, from one second to the age of the universe.
  const T = (s) => LEFT + limit(Math.log10(s) / 17.64, 0, 1) * (W - 2 * LEFT);
  const svg = stage.svg(W, H, 'Three passwords of letters, of signs and of words, each with the time it takes to try them all');
  const shapes = svg.group(), wide = (r) => FULL / r.max, end = (r) => LEFT + r.n * wide(r);
  function draw() {
    shapes.clear();
    ROWS.forEach((r, i) => {
      const y = Y(i), w = wide(r);
      shapes.add('text', { x: LEFT, y: y - 9 }, r.name);
      shapes.add('text', { x: W - LEFT, y: y - 9, class: 'end' }, `${r.n} ${r.one}${r.n === 1 ? '' : 's'}`);
      for (let k = 0; k < r.n; k++) {
        shapes.add('rect', { x: LEFT + k * w + 0.5, y, width: w - 1, height: 28, rx: 4, class: `${r.color} area plain` });
        shapes.add('text', { x: LEFT + (k + 0.5) * w, y: y + 19, class: 'middle', style: 'font-family:var(--mono);fill:var(--text);stroke:none' }, r.text[k]);
      }
      shapes.add('circle', { cx: end(r) + 14, cy: y + 14, r: 14, class: `${r.color} halo` });
      shapes.add('circle', { cx: end(r) + 14, cy: y + 14, r: 8, class: `${r.color} grip` });
      // The time, as a bar on the scale.
      shapes.add('rect', { x: LEFT, y: y + 36, width: W - 2 * LEFT, height: 8, rx: 4, class: 'f area plain', style: 'fill-opacity:.15' });
      shapes.add('rect', { x: LEFT, y: y + 36, width: Math.max(8, T(seconds(r)) - LEFT), height: 8, rx: 4, class: `${r.color} solid plain` });
      for (const s of [86400, YEAR, 1000 * YEAR]) shapes.add('line', { x1: T(s), x2: T(s), y1: y + 33, y2: y + 47, class: 'f' });
      shapes.add('text', { x: LEFT, y: y + 61, class: `${r.color} strong`, style: 'stroke:none' }, words(seconds(r)));
    });
    shapes.add('text', { x: LEFT, y: 306 }, '1 s');
    shapes.add('text', { x: T(86400), y: 306, class: 'middle' }, '1 day');
    shapes.add('text', { x: T(YEAR), y: 306, class: 'middle' }, '1 year');
    shapes.add('text', { x: T(1000 * YEAR) + 8, y: 306, class: 'middle' }, '1000 years');
    shapes.add('text', { x: W - LEFT, y: 306, class: 'end' }, 'universe');
  }
  stage.drawn(draw);
  ROWS.forEach((r, i) => {
    const put = (v) => { r.n = limit(Math.round(v), r.min, r.max); };
    stage.handle({ at: () => [end(r) + 14, Y(i) + 14], way: 'sideways', to: (x) => put((x - 14 - LEFT) / wide(r)),
      axes: [{ label: `Length: ${r.name}`, min: r.min, max: r.max, step: 1, get: () => r.n, set: put }] });
  });
  const set = (i, n) => () => { ROWS[i].n = n; if (i === 0) ROWS[1].n = 8; stage.update(); };
  return {
    checks: { longer: () => !stage.held && ROWS[1].n === 8 && seconds(ROWS[0]) > seconds(ROWS[1]), words: () => !stage.held && seconds(ROWS[2]) > YEAR, advice: () => !stage.held && ROWS[0].n === 15 },
    solve: { longer: set(0, 12), words: set(2, 5), advice: set(0, 15) },
  };
});
