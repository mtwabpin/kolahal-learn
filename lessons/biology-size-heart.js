// A life as a block: as wide as the years, as high as the heartbeats in a minute. Its area is the number of beats in that life. A finger pulls the corner from animal to animal,
// and a heart beats as fast as the corner says.
visual('biology-size-heart', (stage) => {
  // The greatest age known, in years (AnAge), and the pulse at rest, from the middle of its range (Merck Veterinary Manual).
  const ANIMALS = [['mouse', 4, 600, 1], ['rat', 3.8, 325, 1], ['rabbit', 13, 265, 1], ['cat', 30, 130, 1], ['horse', 57, 34, 0], ['elephant', 79.6, 30, 0], ['person', 122.5, 70, -1]];
  const MINUTES = 365.25 * 24 * 60;
  let years = 20, pulse = 60;
  const beats = () => years * pulse * MINUTES / 1e9; // in billions

  const svg = stage.svg(360, 300, 'Years of life against heartbeats in a minute, and a block from zero to a corner that can be moved');
  const plot = stage.plot({ svg, x: [0, 130], y: [0, 650], box: [40, 28, 350, 266], xStep: 20, yStep: 100, xName: '', yName: '' });
  const { X, Y } = plot;
  svg.add('text', { x: 350, y: 298, class: 'end' }, 'years, the oldest known');
  svg.add('text', { x: 350, y: 13, class: 'end' }, 'heartbeats in a minute, at rest');
  const block = plot.inside.add('path', { class: 'c area' });
  plot.curve((x) => (x < 2.9 ? NaN : 1e9 / MINUTES / x), 'd dashed bold');
  svg.add('text', { x: X(95), y: Y(20) - 52, class: 'd middle' }, 'a billion beats');
  svg.add('path', { d: `M${X(95)} ${Y(20) - 47}V${Y(1e9 / MINUTES / 95) - 4}`, class: 'd' });
  const named = ANIMALS.map(([name, a, p, side]) => { svg.add('circle', { cx: X(a), cy: Y(p), r: 4, class: 'f dot' }); return svg.add('text', { x: X(a) + (side === 1 ? 20 : side * 2), y: side === 1 ? Y(p) + 4 : Y(p) - 18, class: side === 1 ? '' : 'middle' }, name); });
  const HEART = [300, 74]; // it moves to the left while the corner is where it stands
  const heart = svg.add('path', { d: 'M0 22C-10 13 -26 4 -26 -9C-26 -18 -19 -23 -12 -23C-7 -23 -2 -20 0 -15C2 -20 7 -23 12 -23C19 -23 26 -18 26 -9C26 4 10 13 0 22Z', class: 'c solid plain' });
  const count = svg.add('text', { x: HEART[0], y: 122, class: 'c strong middle' });
  const under = svg.add('text', { x: HEART[0], y: 139, class: 'middle' }, 'beats in a life');
  const grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];

  let beat = 0;
  const squeeze = () => { const t = beat % 1; svg.set(heart, { transform: `translate(${HEART.join(' ')}) scale(${round(1 - 0.16 * Math.exp(-(((t - 0.2) / 0.12) ** 2)), 3)})` }); };
  stage.motion((seconds) => { beat += seconds * pulse / 60; squeeze(); }, { held: false });
  const here = () => ANIMALS.findIndex(([, a, p]) => a === years && p === pulse);
  function draw() {
    svg.set(block, { d: `M${X(0)} ${Y(0)}V${Y(pulse)}H${X(years)}V${Y(0)}Z` });
    for (const g of grip) svg.set(g, { cx: X(years), cy: Y(pulse) });
    named.forEach((n, i) => svg.set(n, { class: `${n.getAttribute('class').includes('middle') ? 'middle ' : ''}${here() === i ? 'c strong' : ''}` }));
    HEART[0] = years > 82 && pulse > 240 ? 170 : 300;
    svg.set(under, { x: HEART[0] });
    svg.set(count, { x: HEART[0] }, `${say(beats(), 1)} billion`);
    squeeze();
  }
  stage.drawn(draw);
  stage.numbers(() => `**${say(pulse)}** beats a minute, for **${say(years, 1)}** years: about **${say(beats(), 1)} billion** beats`);
  const put = (a, p) => { years = limit(snap(a, 0.5), 3, 125); pulse = limit(snap(p, 5), 10, 650); };
  /** With a finger, the corner goes onto an animal that is close. */
  const pull = (x, y) => {
    const near = ANIMALS.map((a) => [Math.hypot(X(a[1]) - x, Y(a[2]) - y), a]).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < 9) [, years, pulse] = near[1]; else put(plot.xAt(x), plot.yAt(y));
  };
  stage.handle({ at: () => [X(years), Y(pulse)], to: pull, axes: [
    { label: 'Years of life', min: 3, max: 125, step: 0.5, get: () => years, set: (v) => put(v, pulse), say: (v) => `${say(v, 1)} years` },
    { label: 'Heartbeats in a minute', min: 10, max: 650, step: 5, get: () => pulse, set: (v) => put(years, v), say: (v) => `${v} beats a minute` }] });
  const close = (i, da, dp) => !stage.held && Math.abs(years - ANIMALS[i][1]) <= da && Math.abs(pulse - ANIMALS[i][2]) <= dp, go = (i) => () => { [, years, pulse] = ANIMALS[i]; stage.update(); };
  return { checks: { mouse: () => close(0, 0.5, 15), elephant: () => close(5, 4, 5) && beats() > 1.15 && beats() < 1.35, person: () => close(6, 3, 10) }, solve: { mouse: go(0), elephant: go(5), person: go(6) } };
});
