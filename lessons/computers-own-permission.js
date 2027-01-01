// What a permission opens: a day on a map of a small town. A finger pulls the clock on, and the app notes where the phone is as often and as exactly as it
// is allowed to. What it has noted stays with it, whatever is changed later. The town and the day are invented.
visual('computers-own-permission', (stage) => {
  const KM = 62, MAP = [360, 206]; // px for a km: the map is 5.8 km wide
  // The day: from which hour on the person is where, and the way between.
  const HOME = [52, 158], WORK = [286, 58], DOCTOR = [204, 148], FRIEND = [120, 46];
  const DAY = [[0, HOME], [7.5, HOME], [8.5, WORK], [15, WORK], [15.5, DOCTOR], [16.5, DOCTOR], [17.25, FRIEND], [20, FRIEND], [21, HOME], [24, HOME]];
  const OPEN = [7, 12, 18]; // when the app is opened, for a few minutes
  const WHEN = ['Never', 'When open', 'Always'];
  let hour = 0, when = 1, exact = true, notes = [], far = 0, past = false;
  function place(h) {
    const i = Math.max(1, DAY.findIndex(([t]) => t >= h)), [[t0, a], [t1, b]] = [DAY[i - 1], DAY[i]], k = limit((h - t0) / (t1 - t0), 0, 1);
    // Along the streets: first across, then up or down.
    const way = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), gone = k * way, dx = b[0] - a[0], first = Math.min(gone, Math.abs(dx));
    return [a[0] + Math.sign(dx) * first, a[1] + Math.sign(b[1] - a[1]) * (gone - first)];
  }
  /** A few meters off each time, as every measurement is. */
  const off = (n) => [((n * 37) % 11 - 5) * 0.9, ((n * 53) % 13 - 6) * 0.8];
  /** Goes on to hour h, and notes what may be noted on the way, every half hour. */
  function goTo(h) {
    for (let n = Math.floor(far * 2) + (far === 0 && !notes.length ? 0 : 1); n / 2 <= h; n++) {
      const t = n / 2;
      if (when === 2 || (when === 1 && OPEN.includes(t))) notes.push({ t, exact, p: place(t) });
    }
    hour = h;
    far = Math.max(far, h);
  }
  function again() { [hour, far, notes, past] = [0, 0, [], false]; }

  const svg = stage.svg(360, 292, 'A map of a small town with home, work, a doctor and a friend, and below it the hours of a day');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const inside = `own-map-${Math.random().toString(36).slice(2)}`;
  svg.add('clipPath', { id: inside }).append(svg.add('rect', { x: 1, y: 1, width: MAP[0] - 2, height: MAP[1] - 2, rx: 14 }));
  const map = svg.group({ 'clip-path': `url(#${inside})` });
  map.add('rect', { x: 0, y: 0, width: MAP[0], height: MAP[1], class: 'f', style: `${mix(9)};stroke:none` });
  map.add('path', { d: 'M-4 104Q90 84 160 104T364 96', class: 'a', style: 'stroke-width:11;stroke-opacity:.28' });
  for (const y of [46, 58, 148, 158]) map.add('path', { d: `M0 ${y}H360`, class: 'grid', style: 'stroke-width:4' });
  for (const x of [52, 120, 204, 286, 330]) map.add('path', { d: `M${x} 0V206`, class: 'grid', style: 'stroke-width:4' });
  const shapes = map.group(), names = svg.group();
  for (const [name, [x, y], dy] of [['home', HOME, 30], ['work', WORK, -18], ['doctor', DOCTOR, 30], ['friend', FRIEND, -18]]) {
    map.add('path', { d: `M${x - 9} ${y + 8}V${y - 3}L${x} ${y - 11}L${x + 9} ${y - 3}V${y + 8}Z`, class: 'f', style: mix(45) });
    names.add('text', { x, y: y + dy, class: 'middle', style: 'fill:var(--text)' }, name);
  }
  const dots = svg.group({ 'clip-path': `url(#${inside})` }), me = svg.group();
  // A pin, so that it doesn't hide what was noted below it.
  me.add('path', { d: 'M0 -2L-6 -17H6Z', class: 'e solid' });
  me.add('circle', { cy: -22, r: 8, class: 'e grip' });
  const AX = (h) => 20 + h / 24 * 320, AY = 246;
  svg.add('path', { d: `M${AX(0)} ${AY}H${AX(24)}`, class: 'f heavy', style: 'stroke-opacity:.5' });
  for (const h of [0, 6, 12, 18, 24]) { svg.add('path', { d: `M${AX(h)} ${AY + 15}v5`, class: 'axis' }); svg.add('text', { x: AX(h), y: AY + 34, class: 'middle' }, `${h}:00`); }
  const opens = OPEN.map((h) => svg.add('path', { d: `M${AX(h)} ${AY - 12}l-5 -8h10Z`, class: 'b solid' }));
  svg.add('text', { x: AX(7) - 9, y: AY - 13, class: 'b end' }, 'app opened');
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    dots.clear();
    const rough = Math.sqrt(3 / Math.PI) * KM;
    for (const { t, exact: fine, p } of notes) {
      if (fine) { const [a, b] = off(t * 2); dots.add('circle', { cx: p[0] + a, cy: p[1] + b, r: 4, class: 'c solid', style: 'stroke:var(--card);stroke-width:1' }); }
      // Somewhere in the circle, not in its middle.
      else dots.add('circle', { cx: p[0] + 24 * Math.cos(t * 2.4), cy: p[1] + 20 * Math.sin(t * 2.4), r: rough, class: 'c area', style: 'fill-opacity:.1;stroke-width:1.5' });
    }
    const [x, y] = place(hour);
    svg.set(me.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(grip.root, { transform: `translate(${AX(hour)} ${AY})` });
  }
  stage.drawn(draw);
  const clock = (h) => `${Math.floor(h)}:${Math.round((h % 1) * 60) ? '30' : '00'}`;
  stage.numbers(() => `**${clock(hour)}** | the app has noted [c:${notes.length} ${notes.length === 1 ? 'place' : 'places'}]`);
  stage.handle({
    at: () => [AX(hour), AY], way: 'sideways', to: (x) => goTo(limit(snap((x - 20) / 320 * 24, 0.5), 0, 24)),
    axes: [{ label: 'Time of day', min: 0, max: 24, step: 0.5, get: () => hour, set: goTo, say: clock }],
  });
  stage.choice({ label: 'The app may know where the phone is', options: WHEN, get: () => when, set: (i) => { if (i === 0 && notes.length >= 20) past = true; when = i; } });
  stage.choice({ label: 'How exactly', options: ['Exactly', 'About where'], get: () => Number(!exact), set: (i) => { exact = i === 0; } });
  stage.buttons([['A fresh day', again]]);
  const few = () => notes.length === 3 && notes.every((n) => !n.exact), all = () => notes.length >= 45 && notes.every((n) => n.exact);
  const live = (w, e) => { again(); when = w; exact = e; goTo(24); };
  return {
    checks: { little: () => !stage.held && hour >= 20 && few(), much: () => !stage.held && hour === 24 && all(), back: () => !stage.held && past && when === 0 },
    solve: { little: () => { live(1, false); stage.update(); }, much: () => { live(2, true); stage.update(); }, back: () => { live(2, true); past = true; when = 0; stage.update(); } },
    film: {
      little: async (f) => { await f.set(2, 1); await f.press('A fresh day', 0.2); await f.set(0, 24); await f.wait(0.5); },
      much: async (f) => { await f.press('A fresh day', 0.3); await f.set(1, 2); await f.set(2, 0); await f.press('A fresh day', 0.1); await f.set(0, 24); await f.wait(0.5); },
      back: async (f) => { await f.set(1, 0); await f.wait(0.8); },
    },
  };
});
