// What a percentage of rain means: a forecast is calculated 50 times from slightly different starts, and in each the rain falls in another place. The finger moves a town, and the share of the
// 50 in which it gets rain is its percentage. Then one of the 50 is drawn by lot as the real day, again and again.
visual('earth-fifty-tomorrows', (stage) => {
  const W = 360, H = 302, MW = 222, MH = 150, TOP = 162, CW = 32, CH = 23, SIDE = 236; // the large map, and the 50 small ones
  let seed = 9;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  const DAYS = Array.from({ length: 50 }, () => ({ x: 84 + bell() * 34, y: 76 + bell() * 15, a: 48 + bell() * 9, b: 40 + bell() * 7 }));
  const hits = ({ x, y, a, b }, [px, py]) => ((px - x) / a) ** 2 + ((py - y) / b) ** 2 <= 1;
  let town = [184, 96], came = [], last = -1;
  const percent = (p = town) => DAYS.filter((d) => hits(d, p)).length * 2;

  const svg = stage.svg(W, H, 'A map with the rain of 50 calculations and a town, and below the 50 calculations one by one');
  const clip = svg.add('clipPath', { id: 'fifty-map' });
  clip.append(svg.add('rect', { width: MW, height: MH, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#fifty-map)' });
  map.add('rect', { width: MW, height: MH, class: 'd area plain', style: 'fill-opacity:.18' });
  for (const { x, y, a, b } of DAYS) map.add('ellipse', { cx: x, cy: y, rx: a, ry: b, class: 'a area', style: 'fill-opacity:.035;stroke-opacity:.28;stroke-width:1' });
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), home = svg.add('path', { class: 'e grip', style: 'stroke-width:2;stroke-linejoin:round' });
  const big = svg.add('text', { x: SIDE, y: 34, class: 'strong a', style: 'font-size:30px' }), small = ['', ''].map((t, k) => svg.add('text', { x: SIDE, y: 56 + k * 17, style: 'fill:var(--text)' }, t));
  const days = svg.add('text', { x: SIDE, y: 97, style: 'fill:var(--text)' }), wets = svg.add('path', { class: 'a solid plain' }), dries = svg.add('path', { class: 'f', style: 'stroke-width:1.3' });
  // Each small map shows the whole large one.
  const cells = DAYS.map((d, k) => {
    const x = 2 + (k % 10) * 36, y = TOP + Math.floor(k / 10) * 28, id = `fifty-${k}`, c = svg.add('clipPath', { id }), sx = CW / MW, sy = CH / MH;
    c.append(svg.add('rect', { x, y, width: CW, height: CH, rx: 3 }));
    svg.add('rect', { x, y, width: CW, height: CH, rx: 3, class: 'd area plain', style: 'fill-opacity:.18' });
    svg.add('ellipse', { cx: x + d.x * sx, cy: y + d.y * sy, rx: d.a * sx, ry: d.b * sy, class: 'a solid plain', style: 'fill-opacity:.7', 'clip-path': `url(#${id})` });
    return { x, y, sx, sy, edge: svg.add('rect', { x: x - 1, y: y - 1, width: CW + 2, height: CH + 2, rx: 4 }), dot: svg.add('circle', { r: 2.8, style: 'fill:var(--accent);stroke:var(--card);stroke-width:1.2' }) };
  });
  function draw() {
    const [x, y] = town;
    svg.set(halo, { cx: x, cy: y });
    svg.set(home, { d: `M${x - 9} ${y + 8}v-10l9 -8l9 8v10Z` });
    svg.set(big, {}, `${percent()}%`);
    svg.set(small[0], {}, `rain in ${percent() / 2} of`);
    svg.set(small[1], {}, '50 results');
    cells.forEach(({ x: cx, y: cy, sx, sy, edge, dot }, k) => {
      const wet = hits(DAYS[k], town);
      svg.set(dot, { cx: cx + x * sx, cy: cy + y * sy });
      svg.set(edge, { style: k === last ? 'stroke:var(--warn);stroke-width:4' : wet ? 'stroke:var(--info);stroke-width:2' : 'stroke:var(--line);stroke-width:1' });
    });
    // The days that came, as drops and rings, the last 40 of them.
    let w = '', d = '';
    came.slice(-40).forEach((rain, k) => {
      const cx = SIDE + 6 + (k % 10) * 12, cy = 111 + Math.floor(k / 10) * 12;
      if (rain) w += `M${cx} ${cy - 5}q9 10 0 10q-9 0 0 -10Z`; else d += `M${cx - 3} ${cy}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z`;
    });
    svg.set(wets, { d: w });
    svg.set(dries, { d });
    svg.set(days, {}, came.length ? 'The day came:' : '');
  }
  stage.drawn(draw);
  const times = (n) => `${n} ${n === 1 ? 'time' : 'times'}`;
  stage.numbers(() => (came.length ? `The day came ${times(came.length)}: [a:rain] **${came.filter(Boolean).length}** | dry **${came.filter((v) => !v).length}**` : `Chance of rain in the town: **${percent()}%**`));
  const put = (x, y) => { const to = [Math.round(limit(x, 16, MW - 16)), Math.round(limit(y, 16, MH - 14))]; if (to.join() !== town.join()) { town = to; came = []; last = -1; } };
  const axis = (label, k, max) => ({ label, min: 16, max, step: 2, get: () => town[k], set: (v) => put(k ? town[0] : v, k ? v : town[1]), say: () => `${percent()} percent` });
  stage.handle({ at: () => town, to: put, axes: [axis('How far east the town is', 0, MW - 16), axis('How far south the town is', 1, MH - 14)] });
  const one = () => { last = Math.floor(random() * 50); came.push(hits(DAYS[last], town)); };
  stage.buttons([['Let the day come', one], ['10 times', () => { for (let k = 0; k < 10; k++) one(); }]]);
  const seventy = () => percent() >= 66 && percent() <= 74;
  /** For the tests: the first place east of the middle with a chance of [most] or less. */
  const place = (most) => { let x = 84; while (x < MW - 16 && percent([x, 84]) > most) x += 2; put(x, 84); };
  return {
    checks: { seventy: () => !stage.held && seventy(), low: () => !stage.held && percent() >= 6 && percent() <= 14, days: () => !stage.held && seventy() && came.length >= 20 },
    solve: {
      seventy: () => { place(72); stage.update(); }, low: () => { place(12); stage.update(); },
      days: () => { place(72); for (let k = came.length; k < 20; k++) one(); stage.update(); },
    },
  };
});
