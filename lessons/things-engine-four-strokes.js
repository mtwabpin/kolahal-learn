// One cylinder of an engine, cut open. A finger turns the crank, and piston, valves and spark keep step with it: two turns for four strokes.
visual('things-engine-four-strokes', (stage) => {
  // Degrees of the crank, clockwise. 0 is the piston at the top, when the intake begins. 720 is the same again.
  const ROUND = 720, STEP = 5, NAMES = ['Intake', 'Compression', 'Power', 'Exhaust'], COLOR = ['a', 'a', 'c', 'f'];
  let turned = 0, passed = false; // passed: the spark was seen
  const cycle = () => ((turned % ROUND) + ROUND) % ROUND, stroke = () => Math.floor(cycle() / 180), sin = (deg) => Math.sin(deg / 360 * TAU), cos = (deg) => Math.cos(deg / 360 * TAU);

  const W = 360, H = 312, X = 128, CY = 254, R = 36, ROD = 116, HALF = 48, HEAD = 76, LIFT = 11, CAM = 24, BASE = 8, FULL = 2 * R + 9;
  /** From the axis of the crank up to the pin of the piston. */
  const height = (deg) => R * cos(deg) + Math.sqrt(ROD ** 2 - (R * sin(deg)) ** 2), crown = () => CY - height(turned) - 17;
  /** A cam turns half as fast as the crank. [middle] is where its valve is fully open, 90 before and after that it is shut. */
  const away = (middle) => { const d = ((cycle() - middle) % ROUND + ROUND * 1.5) % ROUND - ROUND / 2; return d; }, lift = (middle) => (Math.abs(away(middle)) < 90 ? LIFT * cos(away(middle)) ** 2 : 0);
  const camShape = `M${Array.from({ length: 73 }, (_, k) => { const a = k * 5 - 180, r = BASE + (Math.abs(a) < 45 ? LIFT * cos(2 * a) ** 2 : 0); return `${round(-r * sin(a), 1)} ${round(r * cos(a), 1)}`; }).join('L')}Z`;

  const svg = stage.svg(W, H, 'A cylinder cut open, with its piston, a crank, two valves and a spark plug');
  const L = X - HALF, Q = X + HALF;
  // The head with its two channels, and the walls.
  svg.add('path', { d: `M${L - 12} 42H${Q + 12}V${HEAD}H${L - 12}Z`, class: 'f area plain' });
  const IN = X - 25, EX = X + 25;
  for (const [x, way, c] of [[IN, -1, 'a'], [EX, 1, 'f']]) svg.add('path', { d: `M${x - way * 13} ${HEAD}C${x - way * 13} 50 ${x} 50 ${x + way * 60} 50V68C${x + way * 20} 68 ${x + way * 13} 68 ${x + way * 13} ${HEAD}Z`, class: `${c} plain`, style: `fill:color-mix(in srgb, var(--c) ${c === 'a' ? 30 : 40}%, var(--card))` });
  const gas = svg.add('rect', { x: L, y: HEAD, width: 2 * HALF }), SEED = Array.from({ length: 46 }, (_, i) => [(i * 0.618034) % 1, (i + 0.5) / 46]);
  const dots = SEED.map(() => svg.add('circle', { r: 2.2 }));
  svg.add('path', { d: `M${L} ${HEAD}V192M${Q} ${HEAD}V192`, class: 'f heavy' });
  const burst = svg.add('path', { class: 'b solid' });
  svg.add('path', { d: `M${X - 4} 34H${X + 4}V66H${X - 4}ZM${X} 66V74M${X - 5} 80H${X + 4}V70`, class: 'f bold', style: 'fill:var(--card)' });
  const valves = [IN, EX].map(() => svg.add('path', { class: 'd solid' })), cams = [IN, EX].map(() => svg.add('path', { d: camShape, class: 'd area bold' })), hubs = [IN, EX].map((x) => svg.add('circle', { cx: x, cy: CAM, r: 2.5, class: 'd solid' }));
  // Wheel, crank, rod and piston.
  svg.add('circle', { cx: X, cy: CY, r: 50, class: 'f area' });
  const weight = svg.add('path', { class: 'f solid', style: 'fill-opacity:.6' }), rod = svg.add('path', { class: 'f', style: 'stroke-width:11' });
  const piston = svg.add('path', { class: 'f solid', style: 'stroke:var(--card)' }), pin = svg.add('circle', { cx: X, r: 5, class: 'f dot' });
  svg.add('circle', { cx: X, cy: CY, r: 5, class: 'f dot' });
  const grip = [svg.add('circle', { r: 9, class: 'e grip' }), svg.add('circle', { r: 15, class: 'e halo' })];
  const arrow = svg.arrow('c heavy');
  svg.add('text', { x: L - 16, y: 44, class: 'a end' }, 'in');
  svg.add('text', { x: Q + 22, y: 44 }, 'out');
  const names = NAMES.map((n, i) => { const y = 112 + i * 34; return { back: svg.add('rect', { x: 224, y: y - 20, width: 130, height: 30, rx: 10, class: `${COLOR[i]} area plain` }), text: svg.add('text', { x: 234, y: y }, `${i + 1}  ${n}`) }; });
  const turns = svg.add('text', { x: 234, y: 262, class: 'strong' });

  function draw() {
    const s = stroke(), top = crown(), h = top - HEAD, full = FULL, c = cycle();
    svg.set(gas, { height: Math.max(h, 0), class: `${COLOR[s]} plain`, style: `fill:var(--c);fill-opacity:${[0.18, 0.18 + 0.4 * (1 - h / full), 0.25 + 0.55 * (1 - h / full), 0.22][s]}` });
    SEED.forEach(([u, v], i) => {
      // What flows in or out moves with the piston. What is shut in shares the room that there is.
      const y = s === 0 || s === 3 ? v * full - (full - h) : v * h;
      svg.show(dots[i], y > 0);
      svg.set(dots[i], { cx: L + 6 + u * (2 * HALF - 12), cy: HEAD + limit(y, 2, Math.max(h - 2, 2)), class: `${COLOR[s]} solid plain` });
    });
    [[IN, 90], [EX, 630]].forEach(([x, middle], i) => {
      const y = lift(middle);
      svg.set(valves[i], { d: `M${x - 1.5} ${CAM + BASE + y}H${x + 1.5}V${round(HEAD - 7 + y, 1)}L${x + 15} ${round(HEAD + y, 1)}H${x - 15}L${x - 1.5} ${round(HEAD - 7 + y, 1)}Z` });
      svg.set(cams[i], { transform: `translate(${x} ${CAM}) rotate(${round(away(middle) / 2, 1)})` });
    });
    const px = X + R * sin(turned), py = CY - R * cos(turned), y = top + 17;
    svg.set(weight, { d: `M${-15} -6L-30 24A38 38 0 0 0 30 24L15 -6Z`, transform: `translate(${X} ${CY}) rotate(${turned % 360})` });
    svg.set(rod, { d: `M${X} ${round(y, 1)}L${round(px, 1)} ${round(py, 1)}` });
    svg.set(piston, { d: `M${L + 2} ${round(top, 1)}h${2 * HALF - 4}v34h-26v-8h${-2 * HALF + 56}v8h-26Z` });
    svg.set(pin, { cy: y });
    for (const g of grip) svg.set(g, { cx: px, cy: py });
    const lit = c >= 360 && c < 385, k = 20;
    svg.set(burst, { d: Array.from({ length: 16 }, (_, i) => { const a = i * 22.5, r = i % 2 ? k * 0.35 : k; return `${i ? 'L' : 'M'}${round(X + r * sin(a) * 1.6, 1)} ${round(HEAD + 4 + r * cos(a) * 0.35, 1)}`; }).join('') + 'Z' });
    svg.show(burst, lit);
    if (s === 2 && c > 380 && c < 530) arrow.to(X + 30, top - 26, X + 30, top - 2, 12); else arrow.show(false);
    names.forEach(({ back, text }, i) => { svg.show(back, i === s); svg.set(text, { class: i === s ? `${COLOR[i]} strong` : '' }); });
    svg.set(turns, {}, `turns: ${say(Math.floor(turned / 90) / 4)}`);
  }
  function turn(to) {
    to = snap(to, STEP);
    if (to > 2 * ROUND) to -= ROUND; else if (to < 0) to = to < -90 ? to + ROUND : 0;
    if (turned < 360 && to >= 360) passed = true;
    turned = to;
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [X + R * sin(turned), CY - R * cos(turned)],
    to: (x, y) => { const a = Math.atan2(x - X, CY - y) / TAU * 360; turn(turned + ((a - turned) % 360 + 540) % 360 - 180); },
    axes: [{ label: 'Turn the crank', min: 0, max: 2 * ROUND, step: STEP, get: () => turned, set: turn, say: (v) => `${Math.round(v)}°, ${NAMES[stroke()].toLowerCase()}` }],
  });
  const go = (v) => () => { passed = passed || v >= 360; turned = v; stage.update(); };
  return {
    checks: { full: () => turned >= 170 && turned <= 200, spark: () => passed && cycle() >= 360 && cycle() < 385, round: () => passed && turned >= 715 && turned <= 745 },
    solve: { full: go(180), spark: go(365), round: go(720) },
  };
});
