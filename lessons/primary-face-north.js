// A child seen from above, turned by the nose: left and right turn along, and north stays where it is.
visual('primary-face-north', (stage) => {
  const AT = [180, 156], R = 84, STEP = 15, WINDS = ['north', 'east', 'south', 'west'];
  let turn = 0; // where the child looks: degrees from north, clockwise
  const by = (d, r) => [AT[0] + r * Math.sin(d * Math.PI / 180), AT[1] - r * Math.cos(d * Math.PI / 180)];
  const svg = stage.svg(360, 312, 'A child seen from above, in the middle of a ring with north, east, south and west');
  svg.add('circle', { cx: AT[0], cy: AT[1], r: 112, class: 'f' });
  for (let d = 0; d < 360; d += 45) { const [a, b] = [by(d, 112), by(d, d % 90 ? 106 : 101)]; svg.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'f bold' }); }
  svg.add('path', { d: `M${AT[0]} ${AT[1] - 124}l-9 17h18z`, class: 'c solid' });
  WINDS.forEach((w, i) => { const p = by(i * 90, i % 2 ? 141 : 130); svg.add('text', { x: p[0], y: p[1] + (i ? i === 2 ? 11 : 5 : -3), class: `${i ? '' : 'c '}strong middle` }, w); });
  const child = svg.group(), skin = { class: 'plain', style: 'fill:color-mix(in srgb, var(--warn) 45%, var(--card))' };
  child.add('line', { x1: 0, x2: 0, y1: -20, y2: -R, class: 'e bold dashed' });
  child.add('path', { d: 'M-24 0L-48 -8M24 0L48 -8', class: 'f', style: 'stroke-width:10' });
  child.add('ellipse', { rx: 32, ry: 14, class: 'f solid' });
  child.add('path', { d: 'M-5 -17L0 -27L5 -17Z', ...skin });
  child.add('circle', { r: 19, ...skin });
  child.add('path', { d: 'M-19 0A19 19 0 0 0 19 0Q0 -10 -19 0Z', class: 'plain', style: 'fill:var(--text)' });
  const hands = ['b', 'a'].map((c, i) => ({ side: i ? 90 : -90, e: svg.add('circle', { r: 14, class: `${c} solid` }), t: svg.add('text', { class: 'on middle', style: 'font-size:15px' }, i ? 'R' : 'L') }));
  const grip = svg.group();
  grip.add('circle', { r: 20, class: 'e halo' });
  grip.add('circle', { r: 13, class: 'e grip' });
  stage.drawn(() => {
    svg.set(child.root, { transform: `translate(${AT.join(' ')}) rotate(${turn})` });
    for (const { side, e, t } of hands) { const p = by(turn + side * 0.9, 55); svg.set(e, { cx: p[0], cy: p[1] }); svg.set(t, { x: p[0], y: p[1] + 5 }); }
    const p = by(turn, R);
    svg.set(grip.root, { transform: `translate(${p.map((v) => round(v, 1)).join(' ')})` });
  });
  /** Where north is for the child, in words, if it is one of the four. */
  const north = () => ({ 0: 'in front', 90: 'at the [b:left hand]', 180: 'behind', 270: 'at the [a:right hand]' })[turn];
  stage.numbers(() => (north() ? `Looks [e:${WINDS[turn / 90]}] | north is ${north()}` : `Looks between [e:${WINDS[Math.floor(turn / 90)]}] and [e:${WINDS[(Math.floor(turn / 90) + 1) % 4]}]`));
  const set = (d) => { turn = (Math.round(d / STEP) * STEP % 360 + 360) % 360; };
  stage.handle({ at: () => by(turn, R), to: (x, y) => set(Math.atan2(x - AT[0], AT[1] - y) * 180 / Math.PI),
    axes: [{ label: 'Where you look', min: 0, max: 345, step: STEP, get: () => turn, set, say: (d) => (d % 90 ? `${d} degrees from north` : WINDS[d / 90]) }] });
  const is = (d) => () => !stage.held && turn === d, go = (d) => () => { turn = d; stage.update(); };
  return { checks: { quarter: is(90), behind: is(180), hand: is(270) }, solve: { quarter: go(90), behind: go(180), hand: go(270) } };
});
