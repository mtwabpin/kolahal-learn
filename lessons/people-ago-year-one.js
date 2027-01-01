// The years around the year 1, each a tile. Two pins stand for a birth and for a later year, and every birthday between them is an arc. Astronomers number the same tiles with a year 0.
visual('people-ago-year-one', (stage) => {
  const W = 360, H = 306, L = 12, TILE = 21, N = 16, FIRST = -8, TOP = 148, UP = 62, DOWN = 236; // the first tile is −8 for astronomers: 9 BCE
  let born = -4, now = -4, mode = 0;
  const X = (a) => L + (a - FIRST + 0.5) * TILE, minus = (n) => String(n).replace('-', '−');
  const year = (a) => (mode ? `year ${minus(a)}` : a < 1 ? `${1 - a} BCE` : `${a} CE`), count = () => now - born;
  const at = (x) => limit(Math.round((x - L) / TILE - 0.5) + FIRST, FIRST, FIRST + N - 1);

  const svg = stage.svg(W, H, 'Sixteen years in a row around the year 1, with arcs from birthday to birthday');
  const tiles = Array.from({ length: N }, (_, i) => {
    const a = FIRST + i;
    const box = svg.add('rect', { x: L + i * TILE + 1, y: TOP, width: TILE - 2, height: 30, rx: 4, class: `${a < 1 ? 'a' : 'b'} area plain` });
    return { a, box, text: svg.add('text', { x: X(a), y: TOP + 20, class: 'middle', style: 'fill:var(--text);stroke:none' }) };
  });
  svg.add('text', { x: L + 1, y: 16, class: 'a' }, 'before the year 1'); svg.add('text', { x: L + N * TILE - 1, y: 16, class: 'b end' }, 'from the year 1 on');
  const arcs = Array.from({ length: N - 1 }, () => ({ line: svg.add('path', { class: 'd bold' }), text: svg.add('text', { class: 'd middle', style: 'font-weight:600' }) }));
  const pin = (c, y) => ({ y, stem: svg.add('path', { class: `${c} bold` }), halo: svg.add('circle', { cy: y, r: 14, class: `${c} halo` }), grip: svg.add('circle', { cy: y, r: 9, class: `${c} grip` }), text: svg.add('text', { class: `${c} strong` }) });
  const pins = [pin('e', UP), pin('d', DOWN)];

  function draw() {
    for (const t of tiles) svg.set(t.text, {}, mode ? minus(t.a) : t.a < 1 ? 1 - t.a : t.a);
    arcs.forEach(({ line, text }, k) => {
      const on = k < count(), x = X(born + k);
      svg.show(line, on); svg.show(text, on);
      if (on) { svg.set(line, { d: `M${x} ${TOP - 4}Q${x + TILE / 2} ${TOP - 32} ${x + TILE} ${TOP - 4}` }); svg.set(text, { x: x + TILE / 2 + 3, y: TOP - 26 }, k + 1); }
    });
    [[born, `born in ${year(born)}`], [now, count() ? `turns ${count()} in ${year(now)}` : 'the same year']].forEach(([a, words], i) => {
      const p = pins[i], x = X(a), left = x > W / 2;
      svg.set(p.stem, { d: i ? `M${x} ${TOP + 32}V${p.y}` : `M${x} ${p.y}V${TOP - 3}` });
      svg.set(p.halo, { cx: x }); svg.set(p.grip, { cx: x });
      svg.set(p.text, { x: x + (left ? -20 : 20), y: p.y + 5 + (i ? 14 : -14), class: `${i ? 'd' : 'e'} strong${left ? ' end' : ''}` }, words);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `From [e:${year(born)}] to [d:${year(now)}]: ${count()} ${count() === 1 ? 'year' : 'years'}`);
  const axis = (label, get, set) => [{ label, min: FIRST, max: FIRST + N - 1, step: 1, get, set, say: year }];
  const setBorn = (a) => { born = Math.min(a, now); }, setNow = (a) => { now = Math.max(a, born); };
  stage.handle({ at: () => [X(born), UP], to: (x) => setBorn(at(x)), way: 'sideways', axes: axis('Year of birth', () => born, setBorn) });
  stage.handle({ at: () => [X(now), DOWN], to: (x) => setNow(at(x)), way: 'sideways', axes: axis('Later year', () => now, setNow) });
  stage.choice({ label: 'How the years are numbered', options: ['In history', 'In astronomy'], get: () => mode, set: (v) => { mode = v; } });
  const is2 = (b, n, m) => () => !stage.held && born === b && now === n && mode === m, go = (b, n, m) => () => { [born, now, mode] = [b, n, m]; stage.update(); };
  return {
    checks: { five: is2(-4, 1, 0), nine: is2(-4, 5, 0), ten: is2(-7, 3, 0), zero: is2(-3, 4, 1) },
    solve: { five: go(-4, 1, 0), nine: go(-4, 5, 0), ten: go(-7, 3, 0), zero: go(-3, 4, 1) },
  };
});
