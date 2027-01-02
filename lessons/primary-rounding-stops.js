// Which ten is nearest? A child walks along a street with a bus stop at each ten. Two ribbons show the steps to the stop before and the stop behind.
visual('primary-rounding-stops', (stage) => {
  const FROM = 30, TO = 60, LEFT = 24, WIDE = 10.4, ROAD = 200;
  let at = 38;
  const X = (v) => LEFT + (v - FROM) * WIDE, low = () => Math.min(Math.floor(at / 10) * 10, TO - 10), high = () => low() + 10, down = () => at - low(), up = () => high() - at;
  const nearest = () => (down() < up() ? low() : high());
  const svg = stage.svg(360, 262, 'A street with a bus stop at 30, 40, 50 and 60, and a child between two of them');
  svg.add('rect', { x: 2, y: ROAD, width: 356, height: 14, rx: 5, class: 'f area plain' });
  for (let v = FROM; v <= TO; v++) svg.add('path', { d: `M${X(v)} ${ROAD}v${v % 10 ? (v % 5 ? 6 : 10) : 14}`, class: 'axis' });
  const stops = [30, 40, 50, 60].map((v) => {
    const g = svg.group(), glow = g.add('rect', { x: X(v) - 20, y: 222, width: 40, height: 32, rx: 10, class: 'd area bold' });
    g.add('path', { d: `M${X(v)} ${ROAD}V126`, class: 'f heavy' });
    g.add('rect', { x: X(v) - 13, y: 106, width: 26, height: 22, rx: 5, style: 'fill:var(--info);stroke:none' });
    g.add('path', { d: `M${X(v) - 8} 112h16v8h-16zM${X(v) - 5} 123h1M${X(v) + 4} 123h1`, style: 'fill:none;stroke:var(--card);stroke-width:2.2;stroke-linecap:round' });
    g.add('text', { x: X(v), y: 245, class: 'middle strong', style: 'font-size:18px' }, String(v));
    return { v, glow };
  });
  const ribbons = ['a', 'b'].map((c) => svg.add('rect', { y: 46, height: 26, rx: 5, class: `${c} area bold` })), words = ['a', 'b'].map((c) => svg.add('text', { y: 36, class: `${c} middle strong`, style: 'font-size:18px' }));
  const line = svg.add('path', { class: 'f dashed' }), child = svg.group();
  child.add('path', { d: 'M-5 -22L-8 -2M5 -22L8 -2', style: 'stroke:#4f6d9a;stroke-width:6;stroke-linecap:round' });
  child.add('path', { d: 'M-9 -50Q0 -56 9 -50L8 -20H-8Z', style: 'fill:var(--accent);stroke:none' });
  child.add('circle', { cy: -66, r: 13, style: 'fill:#c98f63;stroke:none' }); child.add('path', { d: 'M-13 -67A13 13 0 0 1 13 -67Q0 -76 -13 -67Z', style: 'fill:#3a2a22;stroke:none' });
  child.add('circle', { cy: -36, r: 15, class: 'e halo' }); child.add('circle', { cy: -36, r: 9, class: 'e grip' });
  stage.drawn(() => {
    const x = X(at);
    [[low(), at], [at, high()]].forEach(([p, q], i) => { svg.show(ribbons[i], q > p); svg.set(ribbons[i], { x: X(p) + 1, width: Math.max(0, (q - p) * WIDE - 2) }); svg.show(words[i], q > p); svg.set(words[i], { x: X((p + q) / 2) }, String(q - p)); });
    svg.set(line, { d: `M${x} 74V${ROAD - 84}` }); svg.set(child.root, { transform: `translate(${round(x, 1)} ${ROAD})` });
    for (const { v, glow } of stops) svg.show(glow, v === nearest());
  });
  stage.numbers(() => (down() === 0 || up() === 0 ? `**${at}** is at a stop` : down() === up() ? `**${at}** is halfway: [d:up to ${high()}]` : `**${at}** is nearest to [d:${nearest()}]`));
  const set = (v) => { at = limit(Math.round(v), FROM, TO); };
  stage.handle({ at: () => [X(at), ROAD - 36], way: 'sideways', to: (x) => set(FROM + (x - LEFT) / WIDE), axes: [{ label: 'Where the child stands', min: FROM, max: TO, step: 1, get: () => at, set }] });
  const go = (v) => () => { at = v; stage.update(); };
  return { checks: { down: () => !stage.held && at === 43, up: () => !stage.held && at === 47, half: () => !stage.held && at === 45 }, solve: { down: go(43), up: go(47), half: go(45) } };
});
