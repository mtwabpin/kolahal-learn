// Impulse: an egg falls on foam. Thicker foam makes the stop longer, and so the force smaller.
visual('physics-egg-drop', (stage) => {
  const G = 10, MASS = 0.05, LIMIT = 25; // kg, and the force in newtons that the egg stands
  let v = 8, foam = 2, sunk = 0, fall = null, end = null; // m/s at the landing, cm, how deep it is in the foam; end: 'whole' or 'broken'
  const height = () => v * v / (2 * G), momentum = () => MASS * v;
  /** The stop takes the whole thickness of the foam, evenly: at half the speed on average. */
  const stop = () => 2 * foam / 100 / v, force = () => momentum() / stop();

  const W = 360, H = 304, GROUND = 290, M = 30, CM = 5, EX = 58, FX = 136, BASE = 256, TALL = 180;
  const svg = stage.svg(W, H, 'An egg above a piece of foam, and beside it two bars: the time of the stop and the force');
  svg.add('line', { x1: 4, x2: 186, y1: GROUND, y2: GROUND, class: 'axis' });
  const pad = svg.add('path', { class: 'd area' }), padWords = svg.add('text', { x: 164, class: 'd strong' });
  const line = svg.add('line', { x1: EX, x2: EX, class: 'e dashed' }), high = svg.add('text', { x: EX + 23, class: 'e strong' });
  const egg = svg.group(), shell = egg.group(), mess = egg.group();
  shell.add('path', { d: 'M0 -26C8 -26 11 -15 11 -10A11 10 0 0 1 -11 -10C-11 -15 -8 -26 0 -26Z', style: 'fill:var(--card);stroke:var(--text);stroke-width:2.5' });
  mess.add('ellipse', { cy: -4, rx: 25, ry: 4.5, class: 'f area plain' });
  mess.add('ellipse', { cy: -7, rx: 9, ry: 6, class: 'b solid plain' });
  mess.add('path', { d: 'M-24 -4l3 -11l5 4l4 -5l1 12M12 -4l1 -10l5 4l4 -4l2 10', style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
  const eggHalo = svg.add('circle', { cx: EX, r: 16, class: 'e halo' }), padHalo = svg.add('circle', { cx: FX, r: 14, class: 'd halo' }), padGrip = svg.add('circle', { cx: FX, r: 8, class: 'd grip' });
  svg.add('line', { x1: 200, x2: 352, y1: BASE, y2: BASE, class: 'axis' });
  const bars = [['b', 230, 'time of', 'the stop'], ['c', 314, 'force', '']].map(([c, x, name, more]) => {
    svg.add('text', { x, y: BASE + 18, class: `${c} middle` }, name);
    svg.add('text', { x, y: BASE + 34, class: `${c} middle` }, more);
    return { bar: svg.add('rect', { x: x - 19, width: 38, class: `${c} area bold` }), words: svg.add('text', { x, class: `${c} strong middle` }), cut: svg.add('path', { d: `M${x - 24} ${BASE - TALL + 22}l48 -10M${x - 24} ${BASE - TALL + 29}l48 -10`, style: 'stroke:var(--card);stroke-width:3' }) };
  });
  const LY = BASE - LIMIT / 60 * TALL;
  svg.add('line', { x1: 286, x2: 352, y1: LY, y2: LY, class: 'bold dashed', style: 'stroke:var(--text)' });
  svg.add('text', { x: 287, y: LY - 5, class: 'end' }, '25 N');
  const top = () => GROUND - foam * CM;

  function draw() {
    const y = top(), at = end || sunk ? y + sunk * CM : y - (fall ?? height()) * M, dent = Math.max(0, at - y);
    svg.set(pad, { d: `M14 ${GROUND}V${y}H${EX - 26}Q${EX - 14} ${y} ${EX - 12} ${y + dent}H${EX + 12}Q${EX + 14} ${y} ${EX + 26} ${y}H158V${GROUND}Z` });
    svg.set(padWords, { y: Math.min((y + GROUND) / 2 + 5, GROUND - 4) }, `${foam} cm`);
    svg.set(egg.root, { transform: `translate(${EX} ${at})` });
    svg.show(shell, end !== 'broken');
    svg.show(mess, end === 'broken');
    const waits = fall === null && !end && !sunk;
    svg.show(line, waits);
    svg.show(high, waits);
    svg.show(eggHalo, waits);
    svg.set(line, { y1: at, y2: y });
    svg.set(high, { y: at - 8 }, `${is(height(), 1).replace('= ', '')} m`);
    svg.set(eggHalo, { cy: at - 13 });
    for (const e of [padHalo, padGrip]) svg.set(e, { cy: y });
    [[stop() * 1000, 80, 'ms'], [force(), 60, 'N']].forEach(([n, most, unit], i) => {
      const tall = Math.min(n / most, 1.06) * TALL;
      svg.show(bars[i].cut, n > most * 1.06); // the bar is cut short
      svg.set(bars[i].bar, { y: BASE - tall, height: tall });
      // In the bar where the line of the limit would go through the number.
      const y = BASE - tall - 8, inside = i === 1 && y > LY - 5 && y < LY + 17;
      svg.set(bars[i].words, { y: inside ? BASE - tall + 20 : y }, `${is(n, 0).replace('= ', '')} ${unit}`);
    });
  }
  const finish = () => { drop.rest(); [fall, sunk, end] = [null, foam, force() <= LIMIT + 1e-9 ? 'whole' : 'broken']; };
  let since = 0;
  const drop = stage.motion((s) => {
    since += s;
    const down = Math.sqrt(2 * height() / G), k = (since - down) / (stop() * 15); // the stop in slow motion
    if (k < 0) fall = height() - G * since * since / 2;
    else [fall, sunk] = [null, Math.max(0.01, foam * (1 - (1 - Math.min(k, 1)) ** 2))];
    if (k >= 1) finish();
    stage.update();
  }, { go: false });
  const again = () => { drop.rest(); [fall, sunk, end] = [null, 0, null]; };
  stage.drawn(draw);
  stage.numbers(() => `Lands at ${v} m/s | [e:Momentum] ${say(momentum())} kg·m/s | ${end ? `The egg is **${end}**` : 'Not dropped yet'}`);
  const setV = (n) => { v = limit(Math.round(n), 2, 10); again(); }, setFoam = (n) => { foam = limit(Math.round(n), 1, 20); again(); };
  stage.handle({
    at: () => [EX, top() - (end ? -sunk * CM : height() * M) - 13], way: 'upright', to: (x, y) => setV(Math.sqrt(2 * G * Math.max(0, (top() - y - 13) / M))),
    axes: [{ label: 'Speed at the landing, by the height', min: 2, max: 10, step: 1, get: () => v, set: setV, say: (n) => `${n} m/s, from ${say(n * n / 20)} m` }],
  });
  stage.handle({
    at: () => [FX, top()], way: 'upright', to: (x, y) => setFoam((GROUND - y) / CM),
    axes: [{ label: 'Thickness of the foam', min: 1, max: 20, step: 1, get: () => foam, set: setFoam, say: (n) => `${n} cm` }],
  });
  stage.buttons([[() => (end ? 'A new egg' : 'Drop it'), () => { if (end) return again(); again(); since = 0; if (stage.calm) finish(); else drop.go(); }]]);
  const put = (speed, cm) => () => { [v, foam] = [speed, cm]; finish(); stage.update(); };
  return {
    checks: { whole: () => end === 'whole' && v === 8, high: () => end === 'whole' && v === 10, thin: () => end === 'whole' && v === 4 && foam === 2 },
    solve: { whole: put(8, 8), high: put(10, 12), thin: put(4, 2) },
  };
});
