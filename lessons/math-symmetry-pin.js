// A flag on tracing paper: the sheet is pinned down and turned about the pin, or slid without a turn. It has to land on a marked place.
visual('math-symmetry-pin', (stage) => {
  const S = 24, X0 = 12, Y0 = 282, WIDE = 14, HIGH = 11, RING = 62; // squares, and how far the grip is from the pin
  const FLAG = [[9, 4], [9, 8], [12, 7], [9, 6]], SHEET = [[8.3, 3.3], [12.7, 3.3], [12.7, 8.7], [8.3, 8.7]]; // foot, top, tip, and where the cloth ends
  let kind = 0, pin = [7, 5], turn = 0, slide = [0, 0]; // the turn in degrees, to the left
  function turned([x, y], [px, py], deg) {
    const a = deg * Math.PI / 180, [dx, dy] = [x - px, y - py];
    return [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  const PLACES = [(p) => turned(p, [7, 5], 90), (p) => turned(p, [7, 7], 180), ([x, y]) => [x - 6, y - 1]];
  const moved = (p) => (kind === 2 ? [p[0] + slide[0], p[1] + slide[1]] : turned(p, pin, turn));
  const lands = () => FLAG.every((p) => { const [a, b] = [moved(p), PLACES[kind](p)]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05; });

  const px = ([x, y]) => [X0 + x * S, Y0 - y * S], n = (p) => px(p).map((v) => round(v, 1)).join(' ');
  const flag = (f) => `M${n(f(FLAG[0]))}L${n(f(FLAG[1]))}L${n(f(FLAG[2]))}L${n(f(FLAG[3]))}`;
  const svg = stage.svg(360, 296, 'A flag, a sheet of tracing paper with the same flag on it, and a marked place where the flag should land');
  let dots = '';
  for (let x = 0; x <= WIDE; x++) for (let y = 0; y <= HIGH; y++) dots += `M${X0 + x * S} ${Y0 - y * S}h.01`;
  svg.add('path', { d: dots, class: 'grid', style: 'stroke-width:3' });
  const sheet = svg.add('path', { class: 'b', style: 'fill:var(--c);fill-opacity:.1;stroke-opacity:.4' });
  const goal = svg.add('path', { class: 'd dashed heavy' });
  svg.add('path', { d: flag((p) => p), class: 'a area bold' });
  const ways = svg.group(), copy = svg.add('path', { class: 'b area bold' });
  const arrows = FLAG.slice(0, 3).map(() => svg.arrow('c bold'));
  const dial = svg.add('circle', { r: RING, class: 'f', style: 'stroke-opacity:.35' }), hand = svg.add('line', { class: 'f bold' });
  const needle = svg.group(), knob = svg.group();
  needle.add('circle', { r: 14, class: 'c halo' });
  needle.add('circle', { r: 8, class: 'c grip' });
  needle.add('circle', { r: 2, style: 'fill:var(--card);stroke:none' });
  knob.add('circle', { r: 14, class: 'f halo' });
  knob.add('circle', { r: 8, class: 'f grip' });
  const FROM = 270; // where the grip is before the turn: right under the pin
  const at = () => { const [x, y] = px(pin), a = (FROM + turn) * Math.PI / 180; return [x + RING * Math.cos(a), y - RING * Math.sin(a)]; };
  const foot = () => px(moved(FLAG[0]));
  const setPin = (x, y) => { pin = [limit(Math.round(x), 3, 11), limit(Math.round(y), 3, 8)]; };
  const setTurn = (v) => { turn = limit(snap(v, 5), -180, 180); };
  const setSlide = (x, y) => { slide = [limit(Math.round(x), -9, 2), limit(Math.round(y), -4, 3)]; };
  const pinHandle = stage.handle({
    at: () => px(pin), to: (x, y) => setPin((x - X0) / S, (Y0 - y) / S),
    axes: [{ label: 'The pin, to the side', min: 3, max: 11, step: 1, get: () => pin[0], set: (v) => setPin(v, pin[1]) }, { label: 'The pin, up', min: 3, max: 8, step: 1, get: () => pin[1], set: (v) => setPin(pin[0], v) }],
  });
  const turnHandle = stage.handle({
    at,
    to: (x, y) => {
      const [cx, cy] = px(pin);
      let v = Math.atan2(cy - y, x - cx) * 180 / Math.PI - FROM;
      // The way round that is nearest to where it was, so that it doesn't jump at half a turn.
      while (v < turn - 180) v += 360;
      while (v > turn + 180) v -= 360;
      setTurn(v > 180 ? v - 360 : v < -180 ? v + 360 : v);
    },
    axes: [{ label: 'Turn of the sheet to the left', min: -180, max: 180, step: 5, get: () => turn, set: setTurn, say: (v) => `${say(v)}°` }],
  });
  const slideHandle = stage.handle({
    at: foot, to: (x, y) => setSlide((x - X0) / S - FLAG[0][0], (Y0 - y) / S - FLAG[0][1]),
    axes: [{ label: 'The sheet, to the side', min: -9, max: 2, step: 1, get: () => slide[0], set: (v) => setSlide(v, slide[1]) }, { label: 'The sheet, up', min: -4, max: 3, step: 1, get: () => slide[1], set: (v) => setSlide(slide[0], v) }],
  });
  stage.drawn(() => {
    svg.set(sheet, { d: `M${SHEET.map((p) => n(moved(p))).join('L')}Z` });
    svg.set(goal, { d: flag(PLACES[kind]) });
    svg.set(copy, { d: flag(moved) });
    ways.clear();
    for (const e of [dial, hand, needle]) svg.show(e, kind < 2);
    for (const h of [pinHandle, turnHandle]) h.show(kind < 2);
    slideHandle.show(kind === 2);
    const [cx, cy] = px(pin), [gx, gy] = kind < 2 ? at() : foot();
    if (kind < 2 && turn) {
      for (const p of FLAG.slice(0, 3)) {
        const r = Math.hypot(p[0] - pin[0], p[1] - pin[1]) * S;
        ways.add('path', { d: `M${n(p)}A${r} ${r} 0 0 ${turn > 0 ? 0 : 1} ${n(moved(p))}`, class: 'c dashed' });
      }
    }
    arrows.forEach((a, i) => (kind === 2 ? a.to(...px(FLAG[i]), ...px(moved(FLAG[i]))) : a.show(false)));
    svg.set(dial, { cx, cy });
    svg.set(hand, { x1: cx, y1: cy, x2: gx, y2: gy });
    svg.set(needle.root, { transform: `translate(${cx} ${cy})` });
    svg.set(knob.root, { transform: `translate(${round(gx, 1)} ${round(gy, 1)})` });
  });
  stage.numbers(() => {
    if (kind === 2) return `[c:slide]: ${say(Math.abs(slide[0]))} to the ${slide[0] > 0 ? 'right' : 'left'}, ${say(Math.abs(slide[1]))} ${slide[1] < 0 ? 'down' : 'up'}`;
    return `[f:turn]: ${Math.abs(turn)}°${Math.abs(turn) % 180 ? ` to the ${turn > 0 ? 'left' : 'right'}` : ''}`;
  });
  stage.choice({ label: 'What to do', options: ['Turn', 'Find the pin', 'Slide'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; pin = [7, 5]; turn = 0; slide = [0, 0]; } } });
  const set = (k, p, t, s) => () => { [kind, pin, turn, slide] = [k, p, t, s]; stage.update(); };
  const done = (k) => () => kind === k && lands();
  return { checks: { quarter: done(0), pin: done(1), slide: done(2) }, solve: { quarter: set(0, [7, 5], 90, [0, 0]), pin: set(1, [7, 7], 180, [0, 0]), slide: set(2, [7, 5], 0, [-6, -1]) } };
});
