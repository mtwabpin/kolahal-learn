// The multiplier as a stream that goes round: 100 coins are spent, and each of eight people passes on a share of what she gets. The rest leaves the stream (red).
// The finger pulls the edge between what goes on and what leaves. On the right all payments are stacked: 100 / (1 − share).
visual('economy-country-many-expenses', (stage) => {
  const FIRST = 100, PEOPLE = 8, ROUNDS = 3, CX = 142, CY = 158, WIDE = 60, TOWER = 300, BASE = 290, U = 0.48, MOST = 0.8;
  const IN = [62, 44, 30, 20], START = -Math.PI * 0.75; // how far inside the stream runs after each time round, and the angle at which it begins
  let share = 0.3, busy = 0;
  const pays = (k) => FIRST * share ** k, total = () => FIRST / (1 - share);
  const inner = (k) => { const turn = Math.min(Math.floor(k / PEOPLE), ROUNDS - 1), part = k / PEOPLE - turn; return IN[turn] + (IN[turn + 1] - IN[turn]) * part; };
  const at = (k, r) => { const a = START + k / PEOPLE * TAU; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  /** A piece of the stream from person [k] on: its inner edge is [from] units outside of the spiral, and it is [w0] wide at first and [w1] at its end. */
  const piece = (k, from, w0, w1, until = 1) => {
    const n = 6, outside = [], inside = [];
    for (let i = 0; i <= n; i++) {
      const t = k + until * i / n, r = inner(t) + from;
      inside.unshift(at(t, r));
      outside.push(at(t, r + w0 + (w1 - w0) * i / n));
    }
    return `M${[...outside, ...inside].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  };

  const svg = stage.svg(360, 326, 'A stream of coins that goes round past eight people and gets thinner at each, and beside it a tower of all payments');
  const stream = svg.group(), people = svg.group(), tower = svg.group(), signs = svg.group(), grip = svg.group();
  for (let k = 0; k < PEOPLE; k++) {
    const [x, y] = at(k, 139);
    people.add('path', { d: `M${x - 8} ${y + 11}v-3a8 7 0 0 1 16 0v3z`, class: 'f area', style: 'fill-opacity:.6' });
    people.add('circle', { cx: x, cy: y - 5, r: 5, class: 'f area', style: 'fill-opacity:.6' });
  }
  svg.add('text', { x: TOWER + 23, y: BASE + 18, class: 'middle' }, 'all payments');
  svg.add('line', { x1: TOWER - 6, x2: TOWER + 52, y1: BASE, y2: BASE, class: 'axis' });

  function draw() {
    for (const g of [stream, tower, signs, grip]) g.clear();
    for (let k = 0; k < PEOPLE * ROUNDS; k++) {
      const w = WIDE * pays(k) / FIRST, lost = k ? WIDE * pays(k - 1) / FIRST - w : 0;
      if (lost > 0.4) stream.add('path', { d: piece(k, w, lost, 0, 0.8), class: 'c area plain', style: 'fill-opacity:.75' });
      if (w > 0.4) stream.add('path', { d: piece(k, 0, w, w), class: 'e area plain', style: `fill-opacity:${k % 2 ? 0.55 : 0.7}` });
      if (w >= 17) { const [x, y] = at(k + 0.52, inner(k + 0.52) + w / 2); signs.add('text', { x, y: y + 5, class: 'middle', style: 'fill:var(--text);font-weight:600' }, say(pays(k), 0)); }
    }
    const [sx, sy] = at(0, 60), [tx, ty] = at(0, 124);
    stream.add('line', { x1: sx, y1: sy, x2: tx, y2: ty, class: 'e heavy' });
    let y = BASE;
    for (let k = 0; k < 40; k++) {
      const h = pays(k) * U;
      if (h < 0.3) break;
      y -= h;
      const own = busy ? 'b' : 'd';
      tower.add('rect', { x: TOWER, y, width: 46, height: h, class: `${own} area ${h < 4 ? 'plain' : ''}`, style: 'fill-opacity:.5;stroke-width:1' });
    }
    tower.add('text', { x: TOWER + 23, y: BASE - total() * U - 9, class: `middle strong ${busy ? 'b' : 'd'}` }, say(total(), 0));
    const [x, gy] = at(1, IN[0] + (IN[1] - IN[0]) / PEOPLE + WIDE * share);
    grip.add('circle', { cx: x, cy: gy, r: 14, class: 'e halo' });
    grip.add('circle', { cx: x, cy: gy, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `Of 100, ${say(share * 100)} are [e:passed on], ${say(100 - share * 100)} [c:leave] | ${busy ? '[b:only the prices rise]' : '[d:as much more is made]'}`);
  const set = (v) => { share = limit(snap(v, 0.1), 0, MOST); }, edge = () => at(1, inner(1) + WIDE * share);
  stage.handle({
    at: edge, to: (x, y) => { const a = START + TAU / PEOPLE; set(((x - CX) * Math.cos(a) + (y - CY) * Math.sin(a) - inner(1)) / WIDE); },
    axes: [{ label: 'Passed on of each 100 coins', min: 0, max: MOST, step: 0.1, get: () => share, set, say: (v) => `${say(v * 100)} coins` }],
  });
  stage.choice({ label: 'How busy people are', options: ['Many are idle', 'All are busy'], get: () => busy, set: (i) => { busy = i; } });
  const go = (s, b) => () => { share = s; busy = b; stage.update(); }, free = () => !stage.held, near = (v) => Math.abs(share - v) < 0.01;
  return {
    checks: { half: () => free() && near(0.5), most: () => free() && near(0.8), busy: () => busy === 1 },
    solve: { half: go(0.5, 0), most: go(0.8, 0), busy: go(0.8, 1) },
  };
});
