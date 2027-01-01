// A door seen from above, cut at two heights: at its latch, which has a slant and a spring, and at its bolt, which has neither. A finger swings the door.
visual('things-locks-latch', (stage) => {
  // gap: how far the door is open, in units. The latch and the bolt stand out from the edge of the door by up to OUT and FAR.
  const OPEN = 96, HELD = 2, CLEAR = 44, OUT = 27, FAR = 27, IN = 3, SLANT = 22, HALF = 10, SPACE = 8;
  let gap = 84, pressed = 0, bolt = 0, was = { shut: false, drawn: false, opened: false, stops: false };
  const latched = () => gap <= HELD && !pressed;
  /** How far the latch stands out: as far as its spring can push it. The frame is in the way of its slant, or of all of it. */
  const latch = (g = gap) => (pressed ? IN : g <= HELD || g >= CLEAR ? OUT : Math.min(OUT, SPACE + SLANT * limit((g + HALF - 34) / (2 * HALF), 0, 1)));
  function swing(to) {
    to = limit(to, 0, OPEN);
    if (gap <= HELD && (latched() || bolt)) { if (to > 12 && bolt && pressed) was.stops = true; to = Math.min(to, HELD); }
    else if (bolt) to = Math.max(to, CLEAR);
    if (gap <= HELD && pressed && to > HELD && was.shut) was.drawn = true; // it left the frame with the handle pressed
    gap = to;
    if (was.drawn && gap > CLEAR) was.opened = true;
    if (gap <= HELD && !pressed && !bolt) was.shut = true;
  }

  const W = 360, H = 236, TOP = 50, THICK = 48, EDGE = 104;
  const svg = stage.svg(W, H, 'A door and its frame from above, cut at the height of the latch and at the height of the bolt');
  const side = [['latch', 'a', 0], ['bolt', 'b', 186]].map(([name, color, x]) => {
    const g = svg.group({ transform: `translate(${x} 0)` });
    const door = g.add('rect', { x: 2, width: EDGE - 2, height: THICK, rx: 2, class: 'e area' }), hollow = g.add('rect', { x: 8, width: EDGE - 8, height: 2 * HALF + 4, style: 'fill:var(--card);stroke:none' });
    const spring = g.add('path', { class: `${color}` }), part = g.add('path', { class: `${color} solid` });
    // The frame: the door rests against its upper part, and behind its edge there is a hole.
    g.add('path', { d: `M172 26H88V48H${EDGE + SPACE}V62H142V86H${EDGE + SPACE}V108H172Z`, class: 'f area' });
    g.add('path', { d: `M${EDGE + SPACE} 48V62M${EDGE + SPACE} 86V108`, class: 'f heavy' });
    g.add('text', { x: 2, y: 18, class: `${color} strong` }, `at the ${name}`);
    return { g, door, hollow, spring, part };
  });
  svg.add('text', { x: 130, y: 42, class: 'middle' }, 'frame');
  const word = svg.add('text', { x: 72 }, 'door');
  const stem = svg.add('path', { class: 'f heavy' }), grip = [svg.add('circle', { r: 9, class: 'e grip' }), svg.add('circle', { r: 15, class: 'e halo' })], state = svg.add('text', { x: 352, y: 226, class: 'strong end' });

  function draw() {
    const y = TOP + gap, mid = y + THICK / 2, e = latch(), b = bolt ? FAR : 0, tail = EDGE + e - 66;
    for (const s of side) { svg.set(s.door, { y }); svg.set(s.hollow, { y: mid - HALF - 2 }); }
    svg.set(side[0].part, { d: `M${tail} ${mid - HALF}H${EDGE + e - SLANT}L${EDGE + e} ${mid + HALF}H${tail}Z` });
    const step = (tail - 10) / 8;
    svg.set(side[0].spring, { d: `M10 ${mid}${Array.from({ length: 7 }, (_, k) => `L${round(10 + (k + 0.8) * step, 1)} ${mid + (k % 2 ? 7 : -7)}`).join('')}L${tail} ${mid}`, class: 'a bold' });
    svg.set(side[1].part, { d: `M${EDGE + b - 70} ${mid - HALF}H${EDGE + b}V${mid + HALF}H${EDGE + b - 70}Z` });
    svg.set(word, { y: y + THICK + 18 });
    svg.set(stem, { d: `M50 ${y + THICK}V${y + THICK + 14}` });
    for (const g of grip) svg.set(g, { cx: 50, cy: y + THICK + 18 });
    svg.set(state, { class: `strong end ${gap <= HELD ? 'd' : ''}` }, gap > HELD ? 'open' : bolt ? 'locked' : latched() ? 'held by the latch' : 'shut, but not held');
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [50, TOP + gap + THICK + 18], to: (x, y) => swing(y - TOP - THICK - 18), way: 'upright',
    axes: [{ label: 'The door', min: 0, max: OPEN, step: 4, get: () => gap, set: swing, say: (v) => (v <= HELD ? 'shut' : `open by ${Math.round(v / OPEN * 100)}%`) }],
  });
  stage.choice({ label: 'The door handle', options: ['Handle at rest', 'Handle pressed'], get: () => pressed, set: (i) => { pressed = i; } });
  // The bolt comes out only where there is room for it.
  stage.choice({ label: 'The key', options: ['Bolt in', 'Bolt out'], get: () => bolt, set: (i) => { if (gap <= HELD || gap >= CLEAR) bolt = i; } });
  const shut = () => { bolt = 0; pressed = 0; swing(0); };
  return {
    checks: { shut: () => gap <= HELD && latched() && !bolt && was.shut, opened: () => was.opened && gap > CLEAR, stops: () => gap <= HELD && bolt === 1 && pressed === 1 && was.stops },
    solve: {
      shut: () => { shut(); stage.update(); },
      opened: () => { shut(); pressed = 1; swing(84); stage.update(); },
      stops: () => { shut(); bolt = 1; pressed = 1; swing(60); stage.update(); },
    },
    film: {
      opened: async (film) => { await film.set(0, 60); await film.wait(0.4); await film.set(1, 1); await film.set(0, 84); },
      stops: async (film) => { await film.set(1, 0); await film.set(0, 0); await film.set(2, 1); await film.set(1, 1); await film.set(0, 60); },
    },
  };
});
