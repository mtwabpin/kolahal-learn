// Seventeen ballots, each a column with five plans in order. Plans are taken out and put back, and the ballots are counted anew: by first places or by points.
visual('math-voting-five-counts', (stage) => {
  const W = 360, H = 268, LEFT = 10, CELL = 20, ROW = 21, TOP = 20, BARS = 152, STEP = 22, ALL = [...'ABCDE'], COLOR = { A: 'a', B: 'b', C: 'c', D: 'd', E: 'e' };
  // Chosen so that five ways to count give five winners: [how many voters, their order].
  const GROUPS = [[6, 'BEADC'], [4, 'CEADB'], [3, 'DAECB'], [2, 'DACEB'], [2, 'ACDBE']];
  const BALLOTS = GROUPS.flatMap(([n, order]) => Array.from({ length: n }, () => [...order])), N = BALLOTS.length;
  let on = new Set(ALL), points = false, beaten = new Set(); // beaten: whom E has met alone and beaten
  const left = (ballot) => ballot.filter((x) => on.has(x));
  /** What each plan gets: its first places, or for each ballot a point for every plan that stands below it. */
  function count() {
    const got = Object.fromEntries(ALL.map((x) => [x, 0]));
    for (const b of BALLOTS) left(b).forEach((x, i, l) => { got[x] += points ? l.length - 1 - i : i ? 0 : 1; });
    return got;
  }
  const only = (names) => on.size === names.length && [...names].every((x) => on.has(x));
  function look() { if (!points && on.size === 2 && on.has('E')) { const [x] = [...on].filter((y) => y !== 'E'), got = count(); if (got.E > got[x]) beaten.add(x); } }

  const svg = stage.svg(W, H, 'Seventeen ballots side by side, each with the plans A to E in the order one voter likes them, and below how much each plan gets');
  svg.add('text', { x: LEFT, y: 13 }, '17 ballots, the best on top');
  const sheet = svg.group(), bars = svg.group();
  stage.drawn(() => {
    sheet.clear(); bars.clear();
    let x = LEFT;
    for (const [n] of GROUPS) { sheet.add('rect', { x: x + 1, y: TOP - 1, width: n * CELL - 2, height: 5 * ROW + 3, rx: 6, class: 'f area plain', style: 'fill-opacity:.12' }); x += n * CELL; }
    BALLOTS.forEach((b, i) => left(b).forEach((p, k) => {
      const strong = points || k === 0, px = LEFT + i * CELL, py = TOP + k * ROW;
      sheet.add('rect', { x: px + 1.5, y: py + 1, width: CELL - 3, height: ROW - 3, rx: 4, class: `${COLOR[p]} ${strong ? 'solid' : 'area'} plain`, style: points ? `fill-opacity:${[1, 0.8, 0.6, 0.4, 0.15][k + 5 - on.size]}` : null });
      sheet.add('text', { x: px + CELL / 2, y: py + 15, class: 'middle', style: `stroke:none;font-weight:600;fill:var(${strong && (!points || k + 5 - on.size < 2) ? '--card' : '--text'})` }, p);
    }));
    const got = count(), most = Math.max(...Object.values(got)), unit = points ? 280 / 68 : 280 / N;
    ALL.forEach((p, i) => {
      const y = BARS + i * STEP, here = on.has(p);
      bars.add('text', { x: LEFT + 4, y: y + 14, class: `strong ${here ? COLOR[p] : 'f'}` }, p);
      if (!here) { bars.add('text', { x: LEFT + 22, y: y + 14, class: 'f' }, 'taken out'); return; }
      bars.add('rect', { x: LEFT + 20, y: y + 1, width: Math.max(2, got[p] * unit), height: STEP - 5, rx: 4, class: `${COLOR[p]} ${got[p] === most ? 'solid' : 'area'}` });
      bars.add('text', { x: LEFT + 26 + got[p] * unit, y: y + 14, class: 'strong' }, got[p]);
    });
    if (!points) { const h = LEFT + 20 + 8.5 * unit; bars.add('line', { x1: h, x2: h, y1: BARS - 2, y2: BARS + 5 * STEP - 2, class: 'dashed', style: 'stroke:var(--text)' }); bars.add('text', { x: h + 50, y: BARS - 7, class: 'middle' }, 'more than half'); }
  });
  stage.numbers(() => {
    const got = count(), list = Object.entries(got).filter(([x]) => on.has(x)), most = Math.max(...list.map((e) => e[1])), top = list.filter((e) => e[1] === most).map((e) => e[0]);
    return `${points ? 'most points' : 'most first places'}: **${top.join(' and ')}** | ${points ? `${most} points` : most * 2 > N ? `${most} of 17: more than half` : `${most} of 17: not half`}`;
  });
  const flip = (x) => { if (on.has(x)) { if (on.size > 2) on.delete(x); } else on.add(x); look(); };
  stage.buttons(ALL.map((x) => [() => (on.has(x) ? `− ${x}` : `+ ${x}`), () => flip(x)]));
  stage.choice({ label: 'What is counted', options: ['First places', 'Points'], get: () => (points ? 1 : 0), set: (i) => { points = i === 1; } });
  const put = (names, p = false) => { on = new Set(names); points = p; look(); stage.update(); };
  const to = async (film, names) => { for (const x of ALL) if (names.includes(x) && !on.has(x)) await film.press(`+ ${x}`); for (const x of ALL) if (!names.includes(x) && on.has(x)) await film.press(`− ${x}`); };
  return {
    checks: {
      last: () => !points && only('BC'), two: () => !points && only('BD'), points: () => points && only('ABCDE'), duels: () => !points && on.size === 2 && on.has('E') && beaten.size === 4,
    },
    solve: { last: () => put('BC'), two: () => put('BD'), points: () => put('ABCDE', true), duels: () => { for (const x of 'ABCD') put(`${x}E`); } },
    film: {
      last: async (film) => { for (const x of 'EAD') await film.press(`− ${x}`, 0.5); },
      two: (film) => to(film, 'BD'),
      points: async (film) => { await to(film, 'ABCDE'); await film.press('Points', 0.8); },
      duels: async (film) => {
        if (points) await film.press('First places', 0.2);
        if (!on.has('E')) await film.press('+ E', 0.2);
        for (const x of 'CBAD') { if (!on.has(x)) await film.press(`+ ${x}`, 0.1); for (const y of ALL) if (y !== x && y !== 'E' && on.has(y)) await film.press(`− ${y}`, 0.1); }
      },
    },
  };
});
