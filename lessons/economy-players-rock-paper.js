// A mixed strategy: rock, paper, scissors. A point in a triangle says how often you play each, in twelfths. The other one knows these shares, but not what comes
// next, and plays what is best against them. Three columns say what each of its three choices would bring it in a round, on average.
visual('economy-players-rock-paper', (stage) => {
  const PARTS = 12, TOP = [122, 46], LOW = [[28, 214], [216, 214]], CORNERS = [TOP, LOW[0], LOW[1]], NAMES = ['rock', 'paper', 'scissors'], COLORS = ['a', 'b', 'c'];
  const share = [7, 2]; // of rock and of paper, in twelfths: the rest is scissors
  let double = 0;
  const mix = () => [share[0], share[1], PARTS - share[0] - share[1]].map((v) => v / PARTS);
  /** What the other wins from a mix with rock, with paper, with scissors, on average in a round. A win with rock counts [r]. */
  const wins = ([r, p, s], stone = double ? 2 : 1) => [stone * s - p, r - s, p - stone * r];
  const best = (m) => { const w = wins(m), top = Math.max(...w); return top < 1e-9 ? null : w.indexOf(top); };
  const place = (m) => [0, 1].map((k) => m.reduce((sum, v, i) => sum + v * CORNERS[i][k], 0));
  /** The mix at a place: the height says how much rock, the way across splits the rest. */
  const mixAt = (x, y) => { const r = (LOW[0][1] - y) / (LOW[0][1] - TOP[1]), from = LOW[0][0] + r * (TOP[0] - LOW[0][0]), s = (x - from) / (LOW[1][0] - LOW[0][0]); return [r, 1 - r - s, s]; };
  const put = (r, p) => { share[0] = limit(Math.round(r), 0, PARTS); share[1] = limit(Math.round(p), 0, PARTS - share[0]); };
  /** The part of the triangle in which choice [k] is the other's best: cut off where another one is better. */
  const region = (k) => {
    let list = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (const j of [0, 1, 2]) {
      if (j === k) continue;
      const f = (m) => { const w = wins(m); return w[k] - w[j]; }, out = [];
      list.forEach((a, i) => {
        const b = list[(i + 1) % list.length], [fa, fb] = [f(a), f(b)];
        if (fa >= 0) out.push(a);
        if (fa * fb < 0) out.push(a.map((v, n) => v + (b[n] - v) * fa / (fa - fb)));
      });
      list = out;
    }
    return list;
  };

  const svg = stage.svg(360, 262, 'A triangle with rock, paper and scissors at its corners and a point in it, and three columns for what the other one wins');
  const field = svg.group(), things = svg.group(), bars = svg.group(), grip = svg.group();
  const thing = (to, k, x, y, size = 1) => {
    const g = to.group({ transform: `translate(${x} ${y}) scale(${size})` }), c = COLORS[k];
    if (k === 0) { g.add('path', { d: 'M-15 7l3 -14 11 -7 12 4 5 12 -6 9h-20Z', class: `${c} area`, style: 'fill-opacity:.55' }); g.add('path', { d: 'M-12 -7l9 5 14 -8M-3 -2l-2 13', class: c }); }
    if (k === 1) { g.add('path', { d: 'M-11 -14h15l7 7v21h-22Z', class: `${c} area`, style: 'fill-opacity:.45' }); g.add('path', { d: 'M4 -14v7h7M-6 -1h12M-6 5h12', class: c }); }
    if (k === 2) { g.add('path', { d: 'M-7 5L9 -14M7 5L-9 -14', class: `${c} bold` }); g.add('circle', { cx: -9, cy: 9, r: 5, class: `${c} bold` }); g.add('circle', { cx: 9, cy: 9, r: 5, class: `${c} bold` }); }
  };

  function draw() {
    for (const g of [field, things, bars, grip]) g.clear();
    for (const k of [0, 1, 2]) field.add('path', { d: `${region(k).map((m, i) => `${i ? 'L' : 'M'}${place(m).map((v) => round(v, 1)).join(' ')}`).join('')}Z`, class: `${COLORS[k]} area plain`, style: 'fill-opacity:.28' });
    field.add('path', { d: `M${CORNERS.map((c) => c.join(' ')).join('L')}Z`, class: 'f' });
    thing(things, 0, TOP[0], TOP[1] - 22);
    thing(things, 1, LOW[0][0] - 2, LOW[0][1] + 24);
    thing(things, 2, LOW[1][0] + 2, LOW[1][1] + 24);
    if (double) things.add('text', { x: TOP[0] + 24, y: TOP[1] - 17, class: 'a strong' }, 'counts 2');
    const m = mix(), w = wins(m), top = best(m), BASE = 138, UNIT = 46;
    bars.add('text', { x: 352, y: 16, class: 'end' }, 'what the other wins');
    bars.add('line', { x1: 244, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
    w.forEach((v, k) => {
      const x = 262 + k * 36, h = Math.abs(v) * UNIT;
      if (h > 0.5) bars.add('rect', { x: x - 12, y: v > 0 ? BASE - h : BASE, width: 24, height: h, rx: 2, class: `${COLORS[k]} area ${k === top ? 'bold' : ''}`, style: `fill-opacity:${k === top ? 0.8 : 0.3}` });
      bars.add('text', { x, y: v > 1e-9 ? BASE - h - 6 : BASE + h + 16, class: `middle ${k === top ? `${COLORS[k]} strong` : ''}` }, say(v));
      thing(bars, k, x, 248, 0.8);
    });
    const [x, y] = place(m);
    grip.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    grip.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const k = best(mix());
    return `[a:rock] ${share[0]}, [b:paper] ${share[1]}, [c:scissors] ${PARTS - share[0] - share[1]} of ${PARTS} | ${k === null ? '**The other can\'t win from that**' : `The other plays **${NAMES[k]}**`}`;
  });
  stage.handle({
    at: () => place(mix()), to: (x, y) => { const [r, p] = mixAt(x, y); put(r * PARTS, p * PARTS); },
    axes: [
      { label: 'Rock, rounds of 12', min: 0, max: PARTS, step: 1, get: () => share[0], set: (v) => put(v, share[1]) },
      { label: 'Paper, rounds of 12', min: 0, max: PARTS, step: 1, get: () => share[1], set: (v) => put(Math.min(share[0], PARTS - v), v) },
    ],
  });
  stage.choice({ label: 'Rules', options: ['All wins count 1', 'A win with rock counts 2'], get: () => double, set: (i) => { double = i; } });
  const go = (d, r, p) => () => { double = d; put(r, p); stage.update(); };
  const even = (d) => double === d && best(mix()) === null;
  return {
    checks: { scissors: () => !double && PARTS - share[0] - share[1] >= 9, even: () => even(0), double: () => even(1) },
    solve: { scissors: go(0, 1, 1), even: go(0, 4, 4), double: go(1, 3, 6) },
  };
});
