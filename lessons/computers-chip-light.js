// A mask with open stripes is printed on a wafer with light. A finger pulls the stripes closer: the light blurs them, until the resist can't tell line from gap.
visual('computers-chip-light', (stage) => {
  const LIGHTS = [{ name: '248 nm', nm: 248, na: 0.8 }, { name: '193 nm', nm: 193, na: 1.35 }, { name: '13.5 nm', nm: 13.5, na: 0.33 }], NM = 2, SOFT = 0.15; // NM: for 1 unit
  let line = 128, light = 0; // nm: how wide a line is, and the gap beside it is as wide
  /** How much of a pattern that repeats every [pitch] nm gets through the lens: 1 is all, 0 nothing. */
  const through = (pitch) => Math.max(0, 1 - LIGHTS[light].nm / (2 * LIGHTS[light].na * pitch));
  /** The light on the wafer at x nm: the stripes as a sum of waves, each weakened by the lens. */
  const bright = (x) => { let v = 0.5; for (let k = 1; k <= 15; k += 2) v += 2 / (Math.PI * k) * Math.sin(Math.PI * k / 2) * through(2 * line / k) * Math.cos(Math.PI * k * x / line); return v; };
  /** How much of the resist is left there, 0 to 1. Around half of the light it is washed off only in part. */
  const left = (v) => limit(0.5 - (v - 0.5) / (2 * SOFT), 0, 1), printed = () => left(bright(0)) < 0.02 && left(bright(line)) > 0.98;

  const W = 360, H = 318, X0 = 20, X1 = 340, MASK = 64, TOP = 102, LOW = 186, WAFER = 276, THICK = 38;
  const X = (nm) => X0 + nm / NM;
  const svg = stage.svg(W, H, 'Light through a mask with stripes, its brightness on the wafer, and the lines that stay in the resist'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const nm = (X1 - X0) * NM;
    // The mask: open from half a line before each multiple of two lines. x = 0 is the middle of an opening.
    for (let c = -line; c < nm + line; c += 2 * line) {
      const a = limit(X(c + line / 2), X0, X1), b = limit(X(c + 1.5 * line), X0, X1);
      if (b > a) g.add('rect', { x: a, y: MASK - 5, width: b - a, height: 10, class: 'f solid plain' });
      const p = limit(X(c + 1.5 * line), X0, X1), q = limit(X(c + 2.5 * line), X0, X1);
      if (q > p) g.add('rect', { x: p, y: MASK + 6, width: q - p, height: TOP - MASK - 10, class: 'b area plain' });
    }
    g.add('text', { x: X1, y: 42, class: 'strong end' }, 'Mask');
    let d = '', r = '';
    for (let k = 0; k <= 640; k++) {
      const v = bright(k / 640 * nm), x = round(X0 + k / 640 * (X1 - X0), 1);
      d += `${k ? 'L' : 'M'}${x} ${round(LOW - limit(v, 0, 1.1) * (LOW - TOP - 8), 1)}`;
      r += `L${x} ${round(WAFER - left(v) * THICK, 1)}`;
    }
    g.add('path', { d: `M${X0} ${LOW}H${X1}`, class: 'axis' });
    g.add('path', { d: `M${X0} ${LOW - (LOW - TOP - 8) / 2}H${X1}`, class: 'f dashed' });
    g.add('path', { d, class: 'b bold', style: 'fill:none' });
    g.add('text', { x: X0, y: LOW + 17 }, 'Light on the wafer');
    g.add('path', { d: `M${X0} ${WAFER}${r}L${X1} ${WAFER}Z`, class: `${printed() ? 'd' : 'c'} area bold` });
    g.add('rect', { x: X0, y: WAFER, width: X1 - X0, height: 14, class: 'f solid plain' });
    g.add('text', { x: X0, y: 309 }, 'Wafer');
    g.add('text', { x: X1, y: 309, class: `end strong ${printed() ? 'd' : 'c'}` }, printed() ? 'clean lines' : 'lines run together');
    const x = X(2 * line);
    g.add('path', { d: `M${x} 42V${MASK - 6}`, class: 'e bold' });
    g.add('circle', { cx: x, cy: 34, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: 34, r: 8, class: 'e grip' });
  });
  stage.numbers(() => `Lines of [e:${line} nm] | light of [b:${LIGHTS[light].nm} nm]`);
  const set = (v) => { line = limit(Math.round(v), 10, 150); };
  stage.handle({ at: () => [X(2 * line), 34], to: (x) => set((x - X0) * NM / 2), way: 'sideways', axes: [{ label: 'Width of a line', min: 10, max: 150, step: 1, get: () => line, set, say: (v) => `${say(v, 0)} nm` }] });
  stage.choice({ label: 'Light', options: LIGHTS.map((l) => l.name), get: () => light, set: (v) => { light = v; } });
  const go = (l, i) => () => { [line, light] = [l, i]; stage.update(); };
  return {
    checks: { blur: () => !stage.held && !light && !printed(), again: () => !stage.held && light > 0 && printed() && line < 101, fine: () => !stage.held && printed() && line <= 20 },
    solve: { blur: go(92, 0), again: go(92, 1), fine: go(18, 2) },
  };
});
