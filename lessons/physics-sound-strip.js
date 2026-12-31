// Sound: a strip of steel is pulled aside by its tip and swings. It crowds the air together and thins it out, and that runs to an ear.
visual('physics-sound-strip', (stage) => {
  const LOWEST = 200, HIGHEST = 800, LONGEST = 128, MOST = 34, LEAST = 4;
  // The air is drawn 100 units for a meter, and the sound runs 90 units each second: about 380 times slower than in truth.
  const METER = 100, SPEED = 90, SOUND = 340;
  let pull = 13, pitch = 300, t = 0.62;
  // A strip half as long swings four times as often.
  const long = (f) => LONGEST * Math.sqrt(LOWEST / f), pitchOf = (l) => snap(limit(LOWEST * (LONGEST / l) ** 2, LOWEST, HIGHEST), 10);
  const wave = () => SOUND / pitch * METER, press = () => pull / MOST * 0.72;
  const phase = (x) => (x - AIR - SPEED * t) / wave() * TAU;
  /** How far the air that belongs at x is from there, and how much more crowded it is than at rest, from −1 to 1. */
  const moved = (x) => -press() * wave() / TAU * Math.sin(phase(x)), crowded = (x) => press() * Math.cos(phase(x));

  const W = 360, H = 286, BASE = 52, FOOT = 176, AIR = 96, END = 322, TOP = 34, CURVE = 240, RED = [206, 104];
  // The air on a canvas, which is quicker for so many dots. Over it the shapes.
  const g = stage.canvas(W, H);
  g.canvas.setAttribute('aria-hidden', 'true');
  const svg = stage.svg(W, H, 'A strip of steel, held at its foot, swings beside air drawn as dots. Bands of crowded air run to an ear. Below, a curve of how crowded the air is');
  svg.root.style.cssText = 'position:absolute;inset:0;height:100%';
  // Spread evenly, and without a pattern.
  const dots = Array.from({ length: 520 }, (_, k) => [AIR - 24 + (k * 0.7548777 % 1) * (END - AIR + 48), TOP + (k * 0.5698403 % 1) * (FOOT - TOP)]);
  svg.add('rect', { x: BASE - 26, y: FOOT, width: 52, height: 14, rx: 4, class: 'f solid plain' });
  const far = svg.add('path', { class: 'b dashed bold' }), strip = svg.add('path', { class: 'b heavy' });
  const track = svg.add('path', { class: 'c bold' }), one = svg.add('circle', { cy: RED[1], r: 6, class: 'c dot' });
  svg.add('path', { d: 'M331 92c4 -22 27 -20 26 0c-1 14 -10 17 -12 28c-2 10 -12 9 -13 0M338 95c2 -11 13 -10 12 0c-1 7 -7 8 -8 14', class: 'f bold' });
  svg.add('line', { x1: AIR, x2: END, y1: CURVE, y2: CURVE, class: 'axis' });
  svg.add('text', { x: AIR - 8, y: CURVE - 20, class: 'end' }, 'crowded');
  svg.add('text', { x: AIR - 8, y: CURVE + 5, class: 'end' }, 'at rest');
  svg.add('text', { x: AIR - 8, y: CURVE + 30, class: 'end' }, 'thin');
  const curve = svg.add('path', { class: 'a heavy' });
  const grip = svg.add('circle', { r: 8, class: 'b grip' }), halo = svg.add('circle', { r: 14, class: 'b halo' });
  const bent = (by, l) => `M${BASE} ${FOOT}Q${BASE} ${round(FOOT - l * 0.5)} ${round(BASE + by)} ${round(FOOT - l)}`;

  // One dot, painted once for each color: a copy of it is quicker than a circle, for so many.
  const stamp = document.createElement('canvas');
  let stamped = '';
  function dotOf(color) {
    if (stamped !== color) {
      stamped = color;
      [stamp.width, stamp.height] = [12, 12];
      const pen = stamp.getContext('2d');
      pen.fillStyle = color;
      pen.arc(6, 6, 5.4, 0, TAU);
      pen.fill();
    }
    return stamp;
  }
  function draw() {
    const l = long(pitch), by = pull * Math.sin(SPEED * t / wave() * TAU);
    svg.set(far, { d: bent(-pull, l) });
    svg.set(strip, { d: bent(by, l) });
    for (const e of [grip, halo]) svg.set(e, { cx: BASE - pull, cy: FOOT - l });
    g.clear();
    const dot = dotOf(stage.color('f'));
    for (const [x, y] of dots) {
      const now = x + moved(x);
      if (now > AIR && now < END) g.drawImage(dot, now - 2, y - 2, 4, 4);
    }
    const most = press() * wave() / TAU;
    svg.set(track, { d: `M${RED[0] - most} ${RED[1] + 12}h${2 * most}M${RED[0] - most} ${RED[1] + 8}v8M${RED[0] + most} ${RED[1] + 8}v8` });
    svg.set(one, { cx: RED[0] + moved(RED[0]) });
    // A few smooth pieces: many short lines take far longer to paint.
    const y = (x) => CURVE - 46 * crowded(x), step = (END - AIR) / 30, lean = (x) => (y(x + 0.5) - y(x - 0.5)) * step / 3;
    let d = `M${AIR} ${y(AIR).toFixed(1)}`;
    for (let k = 0; k < 30; k++) {
      const x = AIR + k * step, to = x + step;
      d += `C${(x + step / 3).toFixed(1)} ${(y(x) + lean(x)).toFixed(1)} ${(to - step / 3).toFixed(1)} ${(y(to) - lean(to)).toFixed(1)} ${to.toFixed(1)} ${y(to).toFixed(1)}`;
    }
    svg.set(curve, { d });
  }
  stage.motion((s) => { t += s; stage.update(); });
  stage.drawn(draw);
  stage.numbers(() => `Pitch: **${pitch} Hz** | Swing: **${Math.round(pull / MOST * 100)}%** of the most`);
  const pulled = (n) => { pull = limit(n, LEAST, MOST); };
  /** Another pitch, with the wave at the strip where it was. */
  const tuned = (f) => { t *= pitch / f; pitch = f; };
  stage.handle({
    at: () => [BASE - pull, FOOT - long(pitch)], to: (x, y) => { pulled(BASE - x); tuned(pitchOf(limit(FOOT - y, 40, LONGEST))); },
    axes: [
      { label: 'How far the tip is pulled', min: LEAST, max: MOST, step: 1, get: () => Math.round(pull), set: pulled, say: (n) => `${Math.round(n / MOST * 100)}%` },
      { label: 'Pitch, higher for a shorter strip', min: LOWEST, max: HIGHEST, step: 10, get: () => pitch, set: tuned, say: (n) => `${n} Hz` },
    ],
  });
  const solve = (p, f) => () => { pulled(p); tuned(f); stage.update(); };
  return {
    checks: { loud: () => pull >= MOST - 2, high: () => !stage.held && pitch >= 570 && pitch <= 630, low: () => !stage.held && pull <= 9 && pitch <= 220 },
    solve: { loud: solve(MOST, 300), high: solve(MOST, 600), low: solve(6, 200) },
  };
});
