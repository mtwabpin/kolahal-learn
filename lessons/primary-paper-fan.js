// A paper fan that opens all the way around: each leaf is a turn of 10 degrees about the pin.
visual('primary-paper-fan', (stage) => {
  const AT = [180, 166], R = 120, LEAF = 10;
  let open = 30;
  const by = (d, r) => [AT[0] + r * Math.sin(d * Math.PI / 180), AT[1] - r * Math.cos(d * Math.PI / 180)], n = (p) => p.map((v) => round(v, 1)).join(' ');
  const svg = stage.svg(360, 330, 'A round paper fan, seen from the front. One stick stays, the other one is turned about the pin');
  // Marks at each quarter of the way around.
  for (const d of [0, 90, 180, 270]) { const [a, b] = [by(d, R + 8), by(d, R + 16)]; svg.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'f bold' }); }
  svg.add('circle', { cx: AT[0], cy: AT[1], r: R, class: 'grid' });
  // Every leaf is folded in its middle: a lighter half and a darker half.
  const leaves = Array.from({ length: 360 / LEAF }, (_, i) => {
    const g = svg.group(), d = i * LEAF, half = LEAF / 2;
    g.add('path', { d: `M${n(AT)}L${n(by(d, R))}L${n(by(d + half, R))}Z`, class: 'a area plain' });
    g.add('path', { d: `M${n(AT)}L${n(by(d + half, R))}L${n(by(d + LEAF, R))}Z`, class: 'a area plain', style: 'fill-opacity:.55' });
    return g;
  });
  const still = by(0, R), bow = svg.add('path', { class: 'e bold' });
  svg.add('line', { x1: AT[0], y1: AT[1], x2: still[0], y2: still[1], class: 'heavy', style: 'stroke:var(--text)' });
  const stick = svg.add('line', { class: 'e heavy' });
  svg.add('circle', { cx: AT[0], cy: AT[1], r: 7, class: 'dot' });
  const words = svg.add('text', { class: 'e strong middle', style: 'font-size:20px' });
  const grip = svg.group();
  grip.add('circle', { r: 20, class: 'e halo' });
  grip.add('circle', { r: 13, class: 'e grip' });
  stage.drawn(() => {
    leaves.forEach((g, i) => svg.show(g, (i + 1) * LEAF <= open));
    const hand = by(open, R), b = open === 360 ? 359.9 : open, mid = by(open / 2, 78);
    svg.set(stick, { x1: AT[0], y1: AT[1], x2: hand[0], y2: hand[1] });
    svg.set(bow, { d: `M${n(by(0, 44))}A44 44 0 ${b > 180 ? 1 : 0} 1 ${n(by(b, 44))}` });
    svg.set(words, { x: mid[0], y: mid[1] + 7 }, `${open}°`);
    svg.show(words, open >= 40);
    svg.set(grip.root, { transform: `translate(${n(hand)})` });
  });
  const NAMES = { 90: 'a quarter turn', 180: 'half a turn', 270: 'three quarters of a turn', 360: 'a full turn' };
  stage.numbers(() => `${open / LEAF} ${open === LEAF ? 'leaf' : 'leaves'} = [e:${open}°]${NAMES[open] ? ` | ${NAMES[open]}` : ''}`);
  const set = (d) => { open = limit(Math.round(d / LEAF) * LEAF, LEAF, 360); };
  // The finger is followed the short way, so the fan doesn't spring shut when it is all around.
  stage.handle({ at: () => by(open, R), to: (x, y) => {
    const d = Math.atan2(x - AT[0], AT[1] - y) * 180 / Math.PI, more = ((d - open + 540) % 360) - 180;
    if (Math.abs(more) < 150) set(open + more);
  }, axes: [{ label: 'How far the fan is open', min: LEAF, max: 360, step: LEAF, get: () => open, set, say: (d) => `${d} degrees${NAMES[d] ? `, ${NAMES[d]}` : ''}` }] });
  const is = (d) => () => !stage.held && open === d, go = (d) => () => { open = d; stage.update(); };
  return { checks: { quarter: is(90), half: is(180), full: is(360) }, solve: { quarter: go(90), half: go(180), full: go(360) } };
});
