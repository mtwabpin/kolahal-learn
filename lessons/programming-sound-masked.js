// Tones in the order of their pitch, and the line below which nothing is heard. A finger moves a loud tone, and the line goes with it.
visual('programming-sound-masked', (stage) => {
  const W = 360, H = 316, BOX = [34, 24, 352, 276], FROM = 0.05, TO = 16, MOST = 90, DOWN = 25, UP = 10, LESS = 14.5; // kHz, dB, and dB for each bark
  const TONES = [[0.09, 16], [0.26, 38], [0.52, 21], [0.75, 36], [1, 30], [1.3, 19], [1.75, 9], [3.2, 22], [6.4, 40]];
  let at = 10 ** 0.5, loud = 62; // kHz and dB
  /** How high a tone lies on the ear's own scale of 24 bands, in bark (Zwicker's formula). */
  const bark = (f) => 13 * Math.atan(0.76 * f) + 3.5 * Math.atan((f / 7.5) ** 2);
  /** The quietest tone that is heard when nothing else sounds, in dB (Terhardt's formula). */
  const quiet = (f) => 3.64 * f ** -0.8 - 6.5 * Math.exp(-0.6 * (f - 3.3) ** 2) + 0.001 * f ** 4;
  /** The quietest tone that is heard beside the loud one: a hill, steep toward low tones and gentle toward high ones. */
  const hill = (f) => { const d = bark(f) - bark(at); return loud - LESS - (d < 0 ? -d * DOWN : d * UP); };
  const line = (f) => Math.max(quiet(f), hill(f));
  const heard = ([f, l]) => l > line(f), hidden = () => TONES.filter((t) => !heard(t)), byLoud = () => TONES.filter(([f, l]) => l > quiet(f) && l <= hill(f)).length;
  const svg = stage.svg(W, H, 'Tones as sticks, low ones at the left and high ones at the right, with a line: what stands below it isn\'t heard');
  const X = (f) => BOX[0] + Math.log(f / FROM) / Math.log(TO / FROM) * (BOX[2] - BOX[0]), Y = (v) => BOX[3] - v / MOST * (BOX[3] - BOX[1]), back = (x) => FROM * (TO / FROM) ** ((x - BOX[0]) / (BOX[2] - BOX[0]));
  for (const v of [20, 40, 60, 80]) { svg.add('path', { d: `M${BOX[0]} ${Y(v)}H${BOX[2]}`, class: 'grid' }); svg.add('text', { x: BOX[0] - 6, y: Y(v) + 4, class: 'end' }, v); }
  for (const [f, t] of [[0.1, '100 Hz'], [1, '1 kHz'], [10, '10 kHz']]) { svg.add('path', { d: `M${X(f)} ${BOX[1]}V${BOX[3]}`, class: 'grid' }); svg.add('text', { x: X(f), y: BOX[3] + 17, class: 'middle' }, t); }
  const area = svg.add('path', { class: 'f area plain', style: 'fill-opacity:.28' }), edge = svg.add('path', { class: 'c bold' }), alone = svg.add('path', { class: 'f dashed' }), sticks = svg.group();
  svg.add('path', { d: `M${BOX[0]} ${BOX[1]}V${BOX[3]}H${BOX[2]}`, class: 'axis' });
  svg.add('text', { x: BOX[0] + 6, y: 14 }, 'dB');
  svg.add('text', { x: BOX[2], y: 14, class: 'end c' }, 'below this line nothing is heard');
  svg.add('text', { x: BOX[2], y: 312, class: 'end' }, 'high tones');
  svg.add('text', { x: BOX[0], y: 312 }, 'low tones');
  const stick = svg.add('path', { class: 'a heavy' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const grid = Array.from({ length: 160 }, (_, k) => FROM * (TO / FROM) ** (k / 159)), curve = (f) => grid.map((v, k) => `${k ? 'L' : 'M'}${X(v).toFixed(1)} ${limit(Y(f(v)), BOX[1], BOX[3]).toFixed(1)}`).join('');
  svg.set(alone, { d: curve(quiet) });
  function draw() {
    const d = curve(line);
    svg.set(edge, { d });
    svg.set(area, { d: `${d}L${BOX[2]} ${BOX[3]}H${BOX[0]}Z` });
    sticks.clear();
    for (const t of TONES) {
      const on = heard(t), [x, y] = [X(t[0]), Y(t[1])];
      sticks.add('path', { d: `M${x} ${BOX[3]}V${y}`, class: on ? 'd heavy' : 'f dashed bold' });
      sticks.add('circle', { cx: x, cy: y, r: 5.5, class: on ? 'd dot' : 'f', style: on ? '' : 'fill:var(--card);stroke-width:2' });
    }
    svg.set(stick, { d: `M${X(at)} ${BOX[3]}V${Y(loud)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(at), cy: Y(loud) });
  }
  stage.drawn(draw);
  // Sideways in 120 equal steps, each the same part higher.
  const STEPS = 120, place = () => Math.round((X(at) - X(0.1)) / (X(10) - X(0.1)) * STEPS), setAt = (k) => { at = back(X(0.1) + limit(Math.round(k), 0, STEPS) / STEPS * (X(10) - X(0.1))); }, setLoud = (v) => { loud = limit(Math.round(v), 10, 85); };
  stage.handle({
    at: () => [X(at), Y(loud)], to: (x, y) => { setAt((x - X(0.1)) / (X(10) - X(0.1)) * STEPS); setLoud((BOX[3] - y) / (BOX[3] - BOX[1]) * MOST); },
    axes: [{ label: 'How high the loud tone is', min: 0, max: STEPS, step: 1, get: place, set: setAt, say: () => `${Math.round(at * 1000)} Hz` }, { label: 'How loud it is', min: 10, max: 85, step: 1, get: () => loud, set: setLoud, say: (v) => `${v} dB` }],
  });
  stage.numbers(() => `[a:loud tone] ${at < 1 ? `${Math.round(at * 100) * 10} Hz` : `${round(at, 1).toFixed(1)} kHz`}, ${loud} dB | [d:needed] ${TONES.length - hidden().length} of ${TONES.length} quiet tones`);
  const go = (k, l) => () => { setAt(k); loud = l; stage.update(); };
  return {
    checks: { one: () => !stage.held && loud <= 65 && !heard(TONES[4]), most: () => !stage.held && hidden().length >= 5, none: () => !stage.held && !byLoud() },
    solve: { one: go(57, 60), most: go(50, 82), none: go(40, 25) },
    test: { hidden, byLoud, quiet, hill, line, bark, go, heard, TONES, STEPS },
  };
});
