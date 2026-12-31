// A gene for insulin goes into a ring of DNA, and the ring into a bacterium. A finger chooses where in the ring. Beside it are
// the eight bacteria that come from that one: whether they live, have the ring, and make insulin.
visual('biology-ring-gene', (stage) => {
  // The places where the ring can be opened, in degrees from the top, clockwise: behind the switch, in the protection, in none, in the copying start.
  const PLACES = [8, 102, 172, 244], HOME = [104, 232];
  let gene = [...HOME], place = -1;

  /** What becomes of the eight: whether each has the ring, lives and makes insulin. */
  const cells = () => Array.from({ length: 8 }, (_, i) => {
    const ring = place !== 3 || i === 0, lives = ring && place !== 1;
    return { ring, lives, insulin: lives && place === 0 };
  });
  const count = (what) => cells().filter((c) => c[what]).length;

  const W = 360, H = 262, CX = 104, CY = 102, R = 72;
  const point = (deg, r = R) => { const a = (deg - 90) * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const arc = (from, to, r = R) => `M${point(from, r).map((v) => round(v, 1)).join(' ')}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, r).map((v) => round(v, 1)).join(' ')}`;
  /** A head for an arc that goes clockwise and ends at deg. */
  const head = (deg, long, wide) => `M${[point(deg + long), point(deg, R + wide), point(deg, R - wide)].map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z`;
  const svg = stage.svg(W, H, 'A ring of DNA with its parts, a gene to put into it, and eight bacteria');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f', style: 'stroke-width:7;stroke-opacity:.6' });
  const flat = 'stroke-width:15;stroke-linecap:butt';
  svg.add('path', { d: arc(322, 340), class: 'd', style: flat });
  svg.add('path', { d: head(340, 13, 13), class: 'd solid plain' });
  svg.add('path', { d: arc(66, 138), class: 'b', style: flat });
  svg.add('path', { d: arc(220, 268), class: 'a', style: flat });
  svg.add('text', { x: 92, y: 60, class: 'd middle' }, 'switch');
  svg.add('text', { x: 160, y: 110, class: 'b end' }, 'protection');
  svg.add('text', { x: 54, y: 142, class: 'a' }, 'copy start');
  const slots = PLACES.map((deg) => { const [a, b] = [point(deg, R - 11), point(deg, R + 11)]; return svg.add('path', { d: `M${a.map((v) => round(v, 1)).join(' ')}L${b.map((v) => round(v, 1)).join(' ')}`, style: 'stroke:var(--text);stroke-width:3' }); });
  const inside = svg.group(), loose = svg.group();
  loose.add('path', { d: 'M-30 0H16', class: 'c', style: flat });
  loose.add('path', { d: 'M16 -13L31 0L16 13Z', class: 'c solid plain' });
  const words = svg.add('text', { x: HOME[0], y: HOME[1] + 28, class: 'c middle' }, 'gene for insulin');
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  svg.add('path', { d: 'M192 8V254', class: 'grid' });
  const dish = svg.group();

  function draw() {
    svg.show(loose, place < 0);
    svg.show(words, place < 0 && gene[0] === HOME[0] && gene[1] === HOME[1]);
    svg.set(loose.root, { transform: `translate(${round(gene[0])} ${round(gene[1])})` });
    inside.clear();
    if (place >= 0) {
      const deg = PLACES[place];
      inside.add('path', { d: arc(deg - 14, deg + 18), style: 'stroke:var(--card);stroke-width:19;stroke-linecap:butt' });
      inside.add('path', { d: arc(deg - 12, deg + 6), class: 'c', style: flat });
      inside.add('path', { d: head(deg + 6, 13, 13), class: 'c solid plain' });
    }
    slots.forEach((s, i) => svg.show(s, i !== place));
    const [x, y] = place < 0 ? gene : point(PLACES[place]);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    dish.clear();
    cells().forEach(({ ring, lives, insulin }, i) => {
      const cx = 238 + (i % 2) * 80, cy = 34 + Math.floor(i / 2) * 64;
      dish.add('rect', { x: cx - 34, y: cy - 20, width: 68, height: 40, rx: 20, class: lives ? 'f area bold' : 'f dashed' });
      if (ring) dish.add('circle', { cx: cx - 14, cy, r: 9, class: 'e bold', style: lives ? '' : 'stroke-opacity:.6' });
      if (!lives) dish.add('path', { d: `M${cx + 6} ${cy - 7}l14 14m0 -14l-14 14`, class: 'f bold' });
      if (insulin) for (let k = 0; k < 6; k++) dish.add('circle', { cx: cx + 4 + (k % 3) * 9, cy: cy - 6 + Math.floor(k / 3) * 12 + (k % 2) * 3, r: 3.6, class: 'c solid plain' });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Alive: **${count('lives')}** | With the ring: **${count('ring')}** | [c:Insulin]: **${count('insulin') ? 'yes' : 'no'}**`);
  const take = (x, y) => {
    gene = [limit(x, 34, 330), limit(y, 16, 240)];
    place = PLACES.findIndex((deg) => { const [a, b] = point(deg); return Math.hypot(a - gene[0], b - gene[1]) < 24; });
  };
  // Let go away from the ring, the gene goes back.
  stage.again.unshift(() => { if (!stage.held && place < 0 && (gene[0] !== HOME[0] || gene[1] !== HOME[1])) { gene = [...HOME]; draw(); } });
  const set = (i) => { if (i) take(...point(PLACES[i - 1])); else take(...HOME); };
  stage.handle({
    at: () => (stage.held || place < 0 ? gene : point(PLACES[place])), to: take,
    axes: [{ label: 'The gene, at which place of the ring', min: 0, max: 4, step: 1, get: () => place + 1, set, say: (i) => ['not in the ring', 'behind the switch', 'in the protection', 'between the parts', 'in the copy start'][i] }],
  });
  const go = (i) => () => { set(i); stage.update(); };
  const film = (i) => async (f) => { await f.move(place < 0 ? HOME : point(PLACES[place]), point(PLACES[i - 1]), 1); await f.wait(1); };
  return {
    checks: { dies: () => !stage.held && place === 1, lost: () => !stage.held && place === 3, insulin: () => !stage.held && place === 0 },
    solve: { dies: go(2), lost: go(4), insulin: go(1) },
    film: { dies: film(2), lost: film(4), insulin: film(1) },
  };
});
