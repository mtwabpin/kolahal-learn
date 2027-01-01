// From many points to one: each letter that is typed moves all points, and every set of places they can be in becomes one circle of a larger machine, drawn as it is found.
visual('programming-machine-sets', (stage) => {
  const W = 360, H = 330, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-weight:600';
  // A circle of the new machine is named by the last letters that were read, as a number: a is 0, b is 1. Place i has a point if the i-th letter from the end is b.
  const AT = { 2: [[62, 205], [180, 138], [180, 272], [298, 205]], 3: [[44, 205], [90, 124], [138, 205], [270, 124], [90, 286], [222, 205], [270, 286], [316, 205]] };
  let k = 2, state = 0, typed = '', last = null, seen = new Set([0]), ways = new Set(); // ways: the arrows that were taken, as circle * 2 + letter
  const count = () => 2 ** k, follow = (s, c) => (s * 2 + c) % count(), on = (s, i) => i === 0 || Boolean(s >> (i - 1) & 1);
  const reset = (n = k) => { [k, state, typed, last, seen, ways] = [n, 0, '', null, new Set([0]), new Set()]; };
  function type(c) {
    last = state * 2 + c;
    ways.add(last);
    state = follow(state, c);
    seen.add(state);
    typed = (typed + 'ab'[c]).slice(-12);
  }
  const svg = stage.svg(W, H, 'Above a small machine with points in some of its places, below a larger machine with one circle for each set of places');
  const g = svg.group();
  function draw() {
    g.clear();
    const at = AT[k], n = k + 1, gap = 74, X = (i) => 180 + (i - k / 2) * gap, Y = 46;
    // The small machine, with all its points.
    for (let i = 0; i < k; i++) {
      g.add('path', { d: `M${X(i) + 16} ${Y}H${X(i + 1) - 24}`, class: 'f' });
      g.add('path', { d: `M${X(i + 1) - 17} ${Y}l-10 -5v10Z`, class: 'f solid' });
      g.add('text', { x: (X(i) + X(i + 1)) / 2, y: Y - 8, class: 'middle', style: `${MONO};font-size:13px` }, i ? 'a, b' : 'b');
    }
    g.add('path', { d: `M${X(0) - 13} ${Y - 9}C${X(0) - 46} ${Y - 30} ${X(0) - 46} ${Y + 30} ${X(0) - 15} ${Y + 11}`, class: 'f' });
    g.add('path', { d: `M${X(0) - 11} ${Y + 8}l-11 -2l6 10Z`, class: 'f solid' });
    g.add('text', { x: X(0) - 42, y: Y + 4, class: 'end', style: `${MONO};font-size:13px` }, 'a, b');
    for (let i = 0; i < n; i++) {
      g.add('circle', { cx: X(i), cy: Y, r: 15, class: i === k ? 'd bold' : 'f bold', style: 'fill:var(--card)' });
      if (i === k) g.add('circle', { cx: X(i), cy: Y, r: 11, class: 'd' });
      if (on(state, i)) g.add('circle', { cx: X(i), cy: Y, r: 6.5, class: 'e solid' });
    }
    g.add('text', { x: 6, y: 94 }, 'Typed');
    g.add('text', { x: 50, y: 94, style: `${MONO};font-size:15px` }, typed || '…');
    // The large machine: arrows first, and a short end where one is still missing.
    const half = (n * 13 + 9) / 2;
    at.forEach(([x, y], s) => { if (!seen.has(s)) g.add('rect', { x: x - half, y: y - 12, width: half * 2, height: 24, rx: 12, class: 'grid', style: 'stroke-dasharray:3 4' }); }); // not found yet
    for (const s of seen) for (const c of [0, 1]) {
      const way = s * 2 + c, to = follow(s, c), [x1, y1] = at[s], [x2, y2] = at[to], known = ways.has(way), hot = way === last, cls = `${c ? 'b' : 'a'}${hot ? ' heavy' : known ? ' bold' : ''}`;
      let d, tip, dir, mid;
      if (s === to) { // the first and the last circle lead to themselves, outward above
        tip = [x1 + 8, y1 - 13]; dir = [-0.25, 1]; mid = [x1, y1 - 46];
        d = `M${x1 - 8} ${y1 - 12}C${x1 - 22} ${y1 - 44} ${x1 + 22} ${y1 - 44} ${tip[0]} ${tip[1]}`;
      } else {
        const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, two = follow(to, 0) === s || follow(to, 1) === s, b = two ? 9 : 0; // there and back: side by side
        const edge = (v) => Math.min(half + 4, Math.abs(ux) > 0.01 ? (half + 3) / Math.abs(ux) : 1e3, Math.abs(uy) > 0.01 ? 16 / Math.abs(uy) : 1e3) + v;
        const from = [x1 + ux * edge(0) - uy * b, y1 + uy * edge(0) + ux * b];
        tip = [x2 - ux * edge(1) - uy * b, y2 - uy * edge(1) + ux * b]; dir = [ux, uy];
        mid = [from[0] + (tip[0] - from[0]) * 0.42 - uy * 11, from[1] + (tip[1] - from[1]) * 0.42 + ux * 11];
        if (!known) { tip = [from[0] + ux * 12, from[1] + uy * 12]; mid = [from[0] + ux * 20, from[1] + uy * 20]; }
        d = `M${from.map((v) => round(v, 1)).join(' ')}L${tip.map((v) => round(v, 1)).join(' ')}`;
      }
      if (s === to && !known) { d = `M${x1 - 6} ${y1 - 13}v-10`; mid = [x1 - 6, y1 - 30]; }
      g.add('path', { d, class: `${cls}${known ? '' : ' dashed'}` });
      if (known) { const l = Math.hypot(...dir), ux = dir[0] / l, uy = dir[1] / l, p = (a, b) => `${round(tip[0] - ux * a - uy * b, 1)} ${round(tip[1] - uy * a + ux * b, 1)}`; g.add('path', { d: `M${p(-2, 0)}L${p(9, 5)}L${p(9, -5)}Z`, class: `${c ? 'b' : 'a'} solid` }); }
      g.add('text', { x: mid[0], y: mid[1] + 4, class: 'middle', style: `${MONO};font-size:13px;stroke:var(--card)` }, 'ab'[c]);
    }
    for (const s of seen) {
      const [x, y] = at[s], ends = on(s, k), here = s === state;
      g.add('rect', { x: x - half, y: y - 12, width: half * 2, height: 24, rx: 12, style: 'fill:var(--card)' });
      g.add('rect', { x: x - half, y: y - 12, width: half * 2, height: 24, rx: 12, class: `${ends ? 'd' : 'f'} ${here ? 'heavy area' : 'bold'}` });
      for (let i = 0; i < n; i++) g.add('circle', { cx: x + (i - k / 2) * 13, cy: y, r: 4.5, class: on(s, i) ? 'e solid' : 'f' });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `Places: ${k + 1} | circles found: **${seen.size}** | arrows: **${ways.size}**${ways.size === count() * 2 ? ' | [d:all there are]' : ''}`);
  stage.buttons([['a', () => type(0)], ['b', () => type(1)], ['Start again', () => reset()]]);
  stage.choice({ label: 'Which letter has to be b', options: ['2nd to last', '3rd to last'], get: () => k - 2, set: (i) => { if (i + 2 !== k) reset(i + 2); } });
  // The shortest text that takes every arrow, and for the larger machine one that finds every circle.
  const WORDS = { all: [2, 'ababbbaa'], eight: [3, 'bbbabaa'] };
  const solve = (name) => () => { reset(WORDS[name][0]); for (const c of WORDS[name][1]) type('ab'.indexOf(c)); stage.update(); };
  const film = (name) => async (f) => {
    const [size, word] = WORDS[name];
    if (k !== size) await f.press(['2nd to last', '3rd to last'][size - 2], 0.3);
    for (const c of word) await f.press(c, 0);
    await f.wait(0.5);
  };
  return {
    checks: { all: () => k === 2 && ways.size === 8, eight: () => k === 3 && seen.size === 8 },
    solve: { all: solve('all'), eight: solve('eight') },
    film: { all: film('all'), eight: film('eight') },
  };
});
