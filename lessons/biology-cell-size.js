// How small a cell is: one picture at true scale, from a fingertip to a molecule of water. A finger moves along a ruler of
// powers of ten and the picture zooms towards one place, where everything lies, each thing beside the next smaller one.
visual('biology-cell-size', (stage) => {
  const W = 360, H = 226, X = W / 2, Y = H / 2 - 4, RULER = 266, LEFT = 20, RIGHT = 340;
  const UM = 1e-6, NM = 1e-9, MOST = 0.03, LEAST = 1e-9;
  // Every size is in meters. at: how large a thing is, for its label and for the checks.
  const THINGS = [
    ['Fingertip', 0.016, '16 mm wide'], ['Ridges of the skin', 5e-4, '0.5 mm apart'], ['Hair', 80 * UM, '80 µm thick'], ['Skin cell', 30 * UM, '30 µm wide'],
    ['Bacterium', 2 * UM, '2 µm long'], ['Virus', 100 * NM, '100 nm wide'], ['Protein', 5 * NM, '5 nm wide'], ['Water molecule', 0.3 * NM, '0.3 nm wide'],
  ];
  let view = MOST; // how much the picture is wide, in meters
  const shown = (size) => size / view * W; // a size in units of the drawing
  /** The thing that is seen best now: the one nearest to a third of the picture. */
  const best = () => THINGS.reduce((a, b) => (Math.abs(Math.log(shown(b[1]) / 130)) < Math.abs(Math.log(shown(a[1]) / 130)) ? b : a));
  /** A length in the unit that suits it. */
  function length(m, digits = 2) {
    const [unit, word] = [[0.01, 'cm'], [1e-3, 'mm'], [UM, 'µm'], [NM, 'nm']].find(([u]) => m >= u * 0.9999) ?? [NM, 'nm'];
    return `${say(Number((m / unit).toPrecision(digits)), 3)} ${word}`;
  }
  const along = () => LEFT + Math.log10(MOST / view) / Math.log10(MOST / LEAST) * (RIGHT - LEFT);
  const viewAt = (x) => MOST / 10 ** ((limit(x, LEFT, RIGHT) - LEFT) / (RIGHT - LEFT) * Math.log10(MOST / LEAST));

  const svg = stage.svg(W, 296, 'A picture that zooms from a fingertip down to a molecule of water, and a ruler of powers of ten under it');
  const clip = `size${Math.random().toString(36).slice(2)}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16 }));
  svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16, class: 'grid' });
  const world = svg.group({ 'clip-path': `url(#${clip})` }), over = svg.group();
  const filled = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const wobble = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s) - 0.5; };

  // The cells of the skin, as a net of six-sided shapes that share their corners. In micrometers.
  const CELLS = [];
  for (let row = -6; row <= 6; row++) {
    for (let col = -7; col <= 7; col++) {
      const cx = 6 + (col + (row & 1 ? 0.5 : 0)) * 30, cy = 4 + row * 26;
      const corners = [[0, -17.3], [15, -8.7], [15, 8.7], [0, 17.3], [-15, 8.7], [-15, -8.7]].map(([x, y]) => {
        const [a, b] = [Math.round(cx + x), Math.round((cy + y) / 3)];
        return [cx + x + wobble(a, b) * 6, cy + y + wobble(b, a) * 6];
      });
      CELLS.push({ cx, cy, corners, own: row === 0 && col === 0 });
    }
  }

  function draw() {
    world.clear();
    over.clear();
    const k = W / view, x = (m) => X + m * k, y = (m) => Y + m * k, name = best()[0];
    const mark = (thing) => (name === thing ? ' bold' : '');
    // The finger: under a view of a few millimeters it is the whole ground.
    if (view > 2e-3) {
      const r = 8e-3 * k, top = y(-7.6e-3);
      world.add('path', { d: `M${X - r} ${H + 20}V${top + r}A${r} ${r} 0 0 1 ${X + r} ${top + r}V${H + 20}`, class: `b${mark('Fingertip')}`, style: filled(26) });
    } else world.add('rect', { x: -5, y: -5, width: W + 10, height: H + 10, class: 'b plain', style: filled(view > 40 * UM ? 26 : 14) });
    if (view > 2.5e-4) {
      for (let i = 1; i < 13; i++) {
        const r = i * 5e-4 * k;
        if (r < 900) world.add('ellipse', { cx: X, cy: Y + 0.0006 * k, rx: r, ry: r * 1.1, class: `b${mark('Ridges of the skin')}`, style: 'stroke-opacity:.55' });
      }
    }
    if (shown(30 * UM) > 4 && view > 3 * UM) {
      const net = CELLS.filter((c) => !c.own && Math.abs(c.cx * UM * k) < 420 && Math.abs(c.cy * UM * k) < 340);
      const shape = (c) => `M${c.corners.map(([a, b]) => `${x(a * UM).toFixed(1)} ${y(b * UM).toFixed(1)}`).join('L')}Z`;
      world.add('path', { d: net.map(shape).join(''), class: 'b' });
      const own = CELLS.find((c) => c.own);
      world.add('path', { d: shape(own), class: `e${mark('Skin cell')}`, style: filled(34) });
      for (const c of [...net, own]) {
        world.add('circle', { cx: x((c.cx + 4) * UM), cy: y((c.cy + 3) * UM), r: 4.5 * UM * k, class: c.own ? 'e' : 'b', style: filled(c.own ? 62 : 40) });
      }
    } else if (view <= 3 * UM) world.add('rect', { x: -5, y: -5, width: W + 10, height: H + 10, class: 'e plain', style: filled(16) });
    if (view > 60 * UM) {
      const far = Math.min(13e-3 * k, 900), off = 75 * UM * k;
      world.add('line', { x1: X - far, y1: Y - off + far * 0.3, x2: X + far, y2: Y - off - far * 0.3, style: `stroke:var(--text);stroke-linecap:butt;stroke-width:${Math.max(80 * UM * k, 1.6)};stroke-opacity:.75` });
    }
    if (shown(2 * UM) > 3 && view > 150 * NM) {
      const l = 2 * UM * k, h = 0.8 * UM * k;
      world.add('rect', { x: X - l * 0.65, y: y(0.55 * UM) - h / 2, width: l, height: h, rx: h / 2, transform: `rotate(-8 ${X} ${y(0.55 * UM)})`, class: `d${mark('Bacterium')}`, style: filled(45) });
    }
    if (shown(100 * NM) > 3 && view > 6 * NM) {
      const cx = x(-45 * NM), cy = y(-45 * NM), r = 43 * NM * k;
      if (r < 700) {
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * TAU;
          world.add('line', { x1: cx + r * Math.cos(a), y1: cy + r * Math.sin(a), x2: cx + r * 1.16 * Math.cos(a), y2: cy + r * 1.16 * Math.sin(a), class: 'c', style: `stroke-width:${Math.max(3.5 * NM * k, 1)}` });
        }
      }
      world.add('circle', { cx, cy, r, class: `c${mark('Virus')}`, style: filled(40) });
    }
    if (shown(5 * NM) > 5) {
      // A chain folded into a ball, beside the place it all zooms to.
      const cx = x(2.3 * NM), cy = y(1.9 * NM), r = 1.05 * NM * k;
      const balls = [[-1.2, 0.3], [0, -1.3], [1.2, -0.4], [0.8, 1], [-0.4, 1.2], [0, 0]];
      for (const [a, b] of balls) world.add('circle', { cx: cx + a * r, cy: cy + b * r, r: r * 1.05, class: 'a', style: filled(42) });
    }
    if (shown(0.3 * NM) > 5) {
      const places = [[0, 0, 0.4], [-0.42, -0.2, 2], [0.4, -0.26, 4], [-0.3, 0.27, 5.4], [0.02, -0.44, 1], [-0.75, 0.12, 3], [-0.02, 0.52, 0], [-0.85, -0.4, 5], [0.8, -0.05, 2.6], [0.42, -0.72, 1.7], [-0.4, -0.7, 3.6], [-0.7, 0.6, 1.2]];
      for (const [a, b, turn] of places) {
        const cx = x(a * NM), cy = y(b * NM);
        for (const s of [-1, 1]) world.add('circle', { cx: cx + 0.096 * NM * k * Math.cos(turn + s * 0.912), cy: cy + 0.096 * NM * k * Math.sin(turn + s * 0.912), r: 0.07 * NM * k, class: 'f', style: filled(25) });
        world.add('circle', { cx, cy, r: 0.1 * NM * k, class: 'c', style: filled(60) });
      }
    }
    // What it is, and a bar of a round length to measure by.
    const thing = best(), bar = 10 ** Math.floor(Math.log10(view / 3 * 1.0001));
    over.add('rect', { x: 8, y: 8, width: Math.max(thing[0].length * 8.6, thing[2].length * 7.2) + 18, height: 44, rx: 12, style: 'fill:var(--card);stroke:none' });
    over.add('text', { x: 17, y: 26, class: 'strong' }, thing[0]);
    over.add('text', { x: 17, y: 44, style: 'fill:var(--text)' }, thing[2]);
    over.add('rect', { x: W - bar * k - 28, y: H - 44, width: bar * k + 20, height: 36, rx: 12, style: 'fill:var(--card);stroke:none' });
    over.add('path', { d: `M${W - 18} ${H - 19}v6h${-bar * k}v-6`, style: 'stroke:var(--text);stroke-width:2' });
    over.add('text', { x: W - 18, y: H - 25, class: 'end', style: 'fill:var(--text)' }, length(bar));
    // The ruler: each mark is ten times smaller than the one before it.
    over.add('line', { x1: LEFT, x2: RIGHT, y1: RULER, y2: RULER, class: 'axis' });
    for (let p = -2; p >= -9; p--) {
      const at = LEFT + Math.log10(MOST / 10 ** p) / Math.log10(MOST / LEAST) * (RIGHT - LEFT), word = { '-2': '1 cm', '-3': '1 mm', '-6': '1 µm', '-9': '1 nm' }[p];
      over.add('line', { x1: at, x2: at, y1: RULER - (word ? 7 : 4), y2: RULER + (word ? 7 : 4), class: 'axis' });
      if (word) over.add('text', { x: at, y: RULER + 27, class: 'middle' }, word);
    }
    over.add('circle', { cx: along(), cy: RULER, r: 14, class: 'e halo' });
    over.add('circle', { cx: along(), cy: RULER, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `The picture is **${length(view)}** wide`);
  stage.handle({
    at: () => [along(), RULER], to: (x) => { view = viewAt(x); }, way: 'sideways',
    axes: [{ label: 'Zoom', min: LEFT, max: RIGHT, step: 2, get: along, set: (v) => { view = viewAt(v); }, say: () => `The picture is ${length(view)} wide: ${best()[0]}` }],
  });
  // Reached when the finger lets go, not on the way past it.
  const large = (size) => !stage.held && shown(size) > 110 && shown(size) < 520;
  const go = (v) => () => { view = v; stage.update(); };
  return {
    checks: { cell: () => large(30 * UM), bacterium: () => large(2 * UM), water: () => !stage.held && shown(0.3 * NM) > 60 },
    solve: { cell: go(55 * UM), bacterium: go(4 * UM), water: go(1.2 * NM) },
  };
});
