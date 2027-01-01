// Why help a relative? A finger carries a bird to one of four nests. In its own it raises two chicks. In another one it gives these up, and more of the chicks
// there grow up. Each chick is filled by the share of the bird's gene copies in it, so the sums of both can be compared.
visual('biology-behavior-kin', (stage) => {
  const W = 360, H = 322, OWN = 2;
  const NESTS = [
    { name: 'its own nest', chicks: 'own chicks', share: 1 / 2, x: 92, y: 74 }, { name: 'its parents\' nest', chicks: 'brothers and sisters', share: 1 / 2, x: 268, y: 74 },
    { name: 'its brother\'s nest', chicks: 'nephews and nieces', share: 1 / 4, x: 92, y: 192 }, { name: 'a stranger\'s nest', chicks: 'not related', share: 0, x: 268, y: 192 },
  ];
  let place = 0, more = 2, pulled = null;

  // ---- The sums ----

  const worth = (k, n) => NESTS[k].share * n;
  const own = worth(0, OWN), here = () => (place ? worth(place, more) : own);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Four nests with chicks, a bird at one of them, and two bars that compare the gene copies');
  const ink = 'fill:var(--text)', FEATHER = '#4f86b8';
  const pie = (into, x, y, r, share, shade) => {
    into.add('circle', { cx: x, cy: y, r, class: `${shade} area`, style: 'fill-opacity:.12' });
    if (share > 0) { const a = share * TAU; into.add('path', { d: `M${x} ${y}L${x} ${y - r}A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${(x + r * Math.sin(a)).toFixed(1)} ${(y - r * Math.cos(a)).toFixed(1)}Z`, class: `${shade} solid plain` }); }
    into.add('path', { d: `M${x - 2.5} ${y - r - 0.5}l2.500 -4l2.500 4Z`, style: 'fill:#e0a03c;stroke:#7a5312;stroke-width:.8' }); // the beak: it is a chick
  };
  const nests = NESTS.map((n) => {
    const rim = svg.add('path', { d: `M${n.x - 62} ${n.y}C${n.x - 56} ${n.y + 40} ${n.x + 56} ${n.y + 40} ${n.x + 62} ${n.y}`, style: 'fill:#a47a4c;fill-opacity:.35;stroke:#8d6234;stroke-width:3' });
    svg.add('path', { d: `M${n.x - 66} ${n.y + 3}l16 6M${n.x + 66} ${n.y + 3}l-16 6M${n.x - 40} ${n.y + 27}l22 4M${n.x + 42} ${n.y + 26}l-24 6`, style: 'stroke:#8d6234;stroke-width:2' });
    svg.add('text', { x: n.x, y: n.y + 46, class: 'middle', style: ink }, n.name);
    return { rim, chicks: svg.group() };
  });
  const halo = svg.add('circle', { r: 20, class: 'e halo' }), bird = svg.group();
  bird.add('path', { d: 'M-12 2L-27 9L-25 1L-12 -4Z', style: `fill:${FEATHER};stroke:#1f3d5c;stroke-width:1.2` });
  bird.add('path', { d: 'M-15 1C-13 -9 0 -11 6 -7C8 -14 19 -14 19 -5C19 7 9 12 -1 11C-9 10 -15 7 -15 1Z', style: `fill:${FEATHER};stroke:#1f3d5c;stroke-width:1.2` });
  bird.add('path', { d: 'M-11 -1C-4 -7 5 -4 6 2C1 7 -8 6 -11 -1Z', style: 'fill:#335f8a;stroke:none' });
  bird.add('path', { d: 'M19 -7L26 -4L18.500 -2Z', style: 'fill:#e0a03c;stroke:#7a5312;stroke-width:.8' });
  bird.add('circle', { cx: 13.5, cy: -7, r: 1.8, style: 'fill:#111;stroke:#fff;stroke-width:.7' });
  // The two sums, as bars of the same scale: five at most.
  const X0 = 84, ONE = 44, bars = [262, 290].map((y, i) => {
    svg.add('text', { x: X0 - 8, y: y + 13, class: 'end', style: ink }, i ? 'helping' : 'own nest');
    return { bar: svg.add('rect', { x: X0, y, height: 18, rx: 4, class: `${i ? 'd' : 'a'} area` }), text: svg.add('text', { y: y + 13, class: 'strong', style: ink }) };
  });
  const atNest = (k) => [NESTS[k].x + (k % 2 ? 12 : -12), NESTS[k].y - 46];
  const where = () => (stage.held && pulled) || atNest(place); // let go, it is at its nest, and can be taken there again

  function draw() {
    nests.forEach(({ rim, chicks }, k) => {
      const n = NESTS[k], count = k === 0 ? (place ? 0 : OWN) : k === place ? more : 0;
      svg.set(rim, { style: `fill:#a47a4c;fill-opacity:${k === place ? 0.6 : 0.25};stroke:#8d6234;stroke-width:3` });
      chicks.clear();
      const rows = count > 5 ? [Math.ceil(count / 2), Math.floor(count / 2)] : [count];
      rows.forEach((m, r) => { for (let i = 0; i < m; i++) pie(chicks, n.x + (i - (m - 1) / 2) * 21, n.y + (rows.length > 1 ? 16 - r * 23 : 10), 8, n.share, k ? 'd' : 'a'); });
      if (!count && k === 0) chicks.add('text', { x: n.x, y: n.y + 12, class: 'middle' }, 'given up');
    });
    const [x, y] = where();
    svg.set(bird.root, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
    svg.set(halo, { cx: x, cy: y });
    bars.forEach(({ bar, text }, i) => {
      const v = i ? (place ? here() : 0) : own, w = v * ONE;
      svg.set(bar, { width: Math.max(w, 0.1) });
      svg.set(text, { x: X0 + w + 9 }, i && !place ? '–' : say(v, 2));
    });
  }
  stage.drawn(draw);
  const part = (s) => (s === 0 ? '0' : `1/${Math.round(1 / s)}`);
  stage.numbers(() => (place ? `${more} more × **${part(NESTS[place].share)}** = **${say(here(), 2)}** | own nest: ${OWN} × 1/2 = **1**` : `2 ${NESTS[0].chicks} × **1/2** = **1** | each chick has half of the bird's gene copies`));
  const nearest = (x, y) => NESTS.reduce((best, n, k) => (Math.hypot(n.x - x, n.y - 30 - y) < Math.hypot(NESTS[best].x - x, NESTS[best].y - 30 - y) ? k : best), 0);
  stage.handle({
    at: where, to: (x, y) => { pulled = [limit(x, 20, W - 20), limit(y, 20, 220)]; place = nearest(...pulled); },
    axes: [{ label: 'The nest where the bird helps', min: 0, max: 3, step: 1, get: () => place, set: (v) => { pulled = null; place = v; }, say: (v) => NESTS[v].name }],
  });
  stage.slider({ label: 'More chicks grow up with its help', color: 'd', min: 1, max: 10, step: 1, get: () => more, set: (v) => { more = v; }, say: String });
  const is = (f) => () => !stage.held && f();
  const go = (k, n) => () => { pulled = null; [place, more] = [k, n]; stage.update(); };
  return {
    checks: { parents: is(() => place === 1 && here() > own), brother: is(() => place === 2 && more === 5), stranger: is(() => place === 3 && more === 10) },
    solve: { parents: go(1, 4), brother: go(2, 5), stranger: go(3, 10) },
  };
});
