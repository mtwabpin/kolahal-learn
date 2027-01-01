// The lever rule as a real lever: the liquid hangs at one end of the beam, the crystals at the other, and the alloy is where it is held.
visual('engineering-phase-lever', (stage) => {
  const LIQUID = 32, SOLID = 43; // % nickel in the two at 1250 °C
  let alloy = 39, share = 0.2; // % nickel in all, and the share of crystals by weight
  const mean = () => share * SOLID + (1 - share) * LIQUID, level = () => Math.abs(mean() - alloy) <= 0.0601;
  const W = 360, X = (v) => 20 + (v - 28) * 16.84, BEAM = 92, PIVOT = 190, svg = stage.svg(W, 318, 'A beam with liquid at its left end and crystals at its right end, held at the mixture of the alloy');
  // A piece of the map, with the beam as the line between its two edges.
  const at = (list) => list.map(([v, t]) => `${round(X(v), 1)} ${round(BEAM - (t - 1250) * 1.3, 1)}`).join('L');
  const clip = svg.add('clipPath', { id: 'phase-lever-map' });
  clip.append(svg.add('rect', { x: 20, y: 22, width: 320, height: 128 }));
  const map = svg.group({ 'clip-path': 'url(#phase-lever-map)' });
  const left = [[21, 1200], [26.4, 1225], [32, 1250], [38, 1275], [44.5, 1300], [51.5, 1325]], right = [[29.7, 1200], [36.4, 1225], [43, 1250], [49.4, 1275], [55.7, 1300]];
  map.add('path', { d: `M${at(left)}L${at(right.slice().reverse())}Z`, class: 'e area plain', style: 'fill-opacity:.16' });
  map.add('path', { d: `M${at(left)}`, class: 'c bold', style: 'stroke-opacity:.6' });
  map.add('path', { d: `M${at(right)}`, class: 'd bold', style: 'stroke-opacity:.6' });
  svg.add('text', { x: 24, y: 18 }, 'a part of the map, around 1250 °C');
  const post = svg.add('path', { class: 'e dashed' }), beam = svg.add('path', { class: 'heavy', style: 'stroke:var(--text)' }), foot = svg.add('path', { class: 'e area bold' });
  const sides = ['c', 'd'].map((c) => ({ rope: svg.add('path', { class: c }), mass: svg.add('circle', { class: `${c} area bold` }), text: svg.add('text', { class: 'middle', style: 'fill:var(--text)' }) }));
  for (const v of [30, 35, 40, 45]) { svg.add('path', { d: `M${X(v)} 212v6`, class: 'axis' }); svg.add('text', { x: X(v), y: 244, class: 'middle' }, v === 45 ? '45% Ni' : v); }
  svg.add('path', { d: 'M20 212H340', class: 'axis' });
  const halo = svg.add('circle', { cy: PIVOT + 22, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: PIVOT + 22, r: 8, class: 'e grip' });
  const bars = ['c', 'd'].map((c) => svg.add('rect', { y: 262, height: 26, class: `${c} area bold` })), cutHalo = svg.add('circle', { cy: 275, r: 14, class: 'halo' }), cut = svg.add('circle', { cy: 275, r: 8, class: 'grip' });
  const words = [svg.add('text', { x: 30, y: 310, class: 'c strong' }), svg.add('text', { x: 330, y: 310, class: 'd strong end' })];
  const Q = (s) => 40 + (1 - s) * 280;
  function draw() {
    const turn = limit((mean() - alloy) * 0.05, -0.2, 0.2), px = X(alloy), ends = [LIQUID, SOLID].map((v) => { const l = X(v) - px; return [px + l * Math.cos(turn), BEAM + l * Math.sin(turn)]; });
    svg.set(beam, { d: `M${ends[0].map((v) => round(v, 1)).join(' ')}L${ends[1].map((v) => round(v, 1)).join(' ')}`, style: `stroke:var(--${level() ? 'good' : 'text'})` });
    svg.set(foot, { d: `M${px} ${BEAM + 2}l-9 15h18Z` });
    svg.set(post, { d: `M${px} ${BEAM + 17}V${PIVOT + 8}` });
    sides.forEach((s, k) => {
      const w = k ? share : 1 - share, r = 22 * Math.sqrt(w), [x, y] = ends[k];
      svg.set(s.rope, { d: `M${round(x, 1)} ${round(y, 1)}V${round(y + 24, 1)}` });
      svg.set(s.mass, { cx: x, cy: y + 24 + r, r });
      svg.set(s.text, { x: x + (k ? 1 : -1) * (r + 22), y: y + 29 + r }, `${Math.round(w * 100)} g`);
    });
    for (const e of [halo, grip]) svg.set(e, { cx: px });
    const c = Q(share);
    svg.set(bars[0], { x: 40, width: c - 40 });
    svg.set(bars[1], { x: c, width: 320 - c });
    for (const e of [cut, cutHalo]) svg.set(e, { cx: c });
    svg.set(words[0], {}, `liquid ${Math.round((1 - share) * 100)} g`);
    svg.set(words[1], {}, `crystals ${Math.round(share * 100)} g`);
  }
  stage.drawn(draw);
  const arm = (v) => say(Math.abs(v - alloy), 1), moment = (w, v) => say(w * 100 * Math.abs(v - alloy), 0);
  stage.numbers(() => `[c:${Math.round((1 - share) * 100)} · ${arm(LIQUID)} = ${moment(1 - share, LIQUID)}] | [d:${Math.round(share * 100)} · ${arm(SOLID)} = ${moment(share, SOLID)}] | ${level() ? 'level' : mean() > alloy ? 'too many crystals' : 'too much liquid'}`);
  const put = (v) => { alloy = limit(snap(v, 0.5), 33, 42); }, split = (v) => { share = limit(snap(v, 0.01), 0.02, 0.98); };
  stage.handle({ at: () => [X(alloy), PIVOT + 22], way: 'sideways', to: (x) => put(28 + (x - 20) / 16.84), axes: [{ label: 'Nickel in the alloy', min: 33, max: 42, step: 0.5, get: () => alloy, set: put, say: (v) => `${say(v, 1)}%` }] });
  stage.handle({ at: () => [Q(share), 275], way: 'sideways', to: (x) => split(1 - (x - 40) / 280), axes: [{ label: 'Share of crystals', min: 0.02, max: 0.98, step: 0.01, get: () => share, set: split, say: (v) => `${Math.round(v * 100)}%` }] });
  const set = (c, s) => () => { alloy = c; share = s; stage.update(); }, is = (c) => !stage.held && Math.abs(alloy - c) < 0.01 && level();
  return { checks: { forty: () => is(40), less: () => is(35), half: () => !stage.held && share === 0.5 && level() }, solve: { forty: set(40, 0.73), less: set(35, 0.27), half: set(37.5, 0.5) } };
});
