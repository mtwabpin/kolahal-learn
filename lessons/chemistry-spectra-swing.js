// Bonds that swing: a finger moves through infrared light of every wavenumber. Where a bond swings at the same rate it takes the light in, and the curve has a trough.
visual('chemistry-spectra-swing', (stage) => {
  // Bands: [wavenumber, width, depth, which bond]. Schematic, not measured: the places are those of general tables (OpenStax table 12.1, LibreTexts' absorption table), the same for every molecule with that bond. Widths and depths are chosen: 0.9 for strong, 0.5 for medium, wide for O-H.
  const H = (x, y, to) => ({ x, y, r: 9, c: 'f', text: 'H', to, kind: 'CH' });
  const KINDS = [
    { name: 'Ethanol', atoms: [{ x: 104, y: 84, text: 'C' }, { x: 170, y: 52, text: 'C', to: 0, kind: 'CC' }, { x: 238, y: 84, text: 'O', c: 'a', to: 1, kind: 'CO' }, { x: 288, y: 56, text: 'H', r: 11, to: 2, kind: 'OH' },
      H(62, 62, 0), H(74, 118, 0), H(128, 124, 0), H(150, 12, 1), H(200, 16, 1)],
      bands: [[3300, 200, 0.9, 'OH'], [2960, 35, 0.5, 'CH'], [2870, 35, 0.5, 'CH'], [1450, 25, 0.5, 'bend'], [1375, 20, 0.5, 'bend'], [1050, 30, 0.9, 'CO']] },
    { name: 'Propanone', atoms: [{ x: 112, y: 88, text: 'C' }, { x: 180, y: 62, text: 'C', to: 0, kind: 'CC' }, { x: 180, y: 14, text: 'O', c: 'a', to: 1, kind: 'C=O' }, { x: 248, y: 88, text: 'C', to: 1, kind: 'CC' },
      H(70, 70, 0), H(82, 122, 0), H(134, 126, 0), H(290, 70, 3), H(278, 122, 3), H(226, 126, 3)],
      bands: [[2960, 35, 0.5, 'CH'], [2870, 35, 0.5, 'CH'], [1715, 25, 0.9, 'C=O'], [1450, 25, 0.5, 'bend'], [1375, 20, 0.5, 'bend']] },
    { name: 'Acetic acid', atoms: [{ x: 112, y: 88, text: 'C' }, { x: 180, y: 62, text: 'C', to: 0, kind: 'CC' }, { x: 180, y: 14, text: 'O', c: 'a', to: 1, kind: 'C=O' }, { x: 246, y: 88, text: 'O', c: 'a', to: 1, kind: 'CO' }, { x: 296, y: 62, text: 'H', r: 11, to: 3, kind: 'OH' },
      H(70, 70, 0), H(82, 122, 0), H(134, 126, 0)],
      bands: [[3000, 280, 0.9, 'OH'], [1710, 25, 0.9, 'C=O'], [1450, 25, 0.5, 'bend'], [1375, 20, 0.5, 'bend'], [1275, 30, 0.9, 'CO']] },
  ];
  const WORDS = { OH: ['a', 'O-H'], 'C=O': ['c', 'C=O'], CO: ['b', 'C-O'], CH: ['d', 'C-H'], CC: ['f', 'C-C'], bend: ['f', ''] };
  let kind = 0, light = 2300, time = 0;
  const gauss = (v, [c, w]) => Math.exp(-(((v - c) / w) ** 2)), through = (v) => KINDS[kind].bands.reduce((t, b) => t * (1 - b[2] * gauss(v, b)), 0.96);
  /** How strongly each kind of bond swings in this light, 0 to 1. */
  const swings = () => { const s = {}; for (const b of KINDS[kind].bands) s[b[3]] = Math.max(s[b[3]] ?? 0, gauss(light, b) * (0.45 + 0.55 * b[2])); return s; };
  const strongest = () => Object.entries(swings()).sort((a, b) => b[1] - a[1])[0];

  const svg = stage.svg(360, 312, 'A molecule whose bonds can swing, and its schematic infrared spectrum with a light to move along it');
  const TOP = 158, BASE = 268, LEFT = 30, WIDE = 314;
  // As on printed spectra: the left half is 4000 to 2000, the right half 2000 to 500.
  const X = (v) => LEFT + (v > 2000 ? (4000 - v) / 4000 : 0.5 + (2000 - v) / 3000) * WIDE, back = (x) => { const u = (x - LEFT) / WIDE; return u < 0.5 ? 4000 - u * 4000 : 2000 - (u - 0.5) * 3000; }, Y = (t) => BASE - t * (BASE - TOP);
  for (const v of [4000, 3000, 2000, 1500, 1000, 500]) { svg.add('line', { x1: X(v), x2: X(v), y1: TOP, y2: BASE, class: 'grid' }); svg.add('text', { x: limit(X(v), 20, 340), y: 308, class: 'middle' }, v); }
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: BASE, y2: BASE, class: 'axis' });
  const beam = svg.add('line', { y1: TOP - 8, y2: BASE, class: 'e bold' }), curve = svg.add('path', { class: 'f bold', style: 'fill:none;stroke:var(--text)' }), dot = svg.add('circle', { r: 6, class: 'e dot' });
  const halo = svg.add('circle', { cy: 282, r: 14, class: 'e halo', style: 'fill:var(--card)' }), grip = svg.add('circle', { cy: 282, r: 8, class: 'e grip' });
  const picture = svg.group();
  function shape() {
    let d = '';
    for (let k = 0; k <= 400; k++) { const x = LEFT + k / 400 * WIDE; d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${Y(through(back(x))).toFixed(1)}`; }
    svg.set(curve, { d });
  }
  shape();
  function draw() {
    const s = swings(), { atoms } = KINDS[kind], beat = stage.calm ? 0 : Math.sin(time * 14);
    picture.clear();
    // Each atom follows what its bond does. A light one goes far, a heavy one and what hangs on it less.
    const place = atoms.map((a) => [a.x, a.y]);
    atoms.forEach((a, i) => {
      if (a.to === undefined) return;
      const b = atoms[a.to], l = Math.hypot(a.x - b.x, a.y - b.y), [ux, uy] = [(a.x - b.x) / l, (a.y - b.y) / l];
      a.way = [ux, uy];
      const d = (s[a.kind] ?? 0) * beat * (a.text === 'H' ? 9 : 7), bend = a.text === 'H' && a.kind === 'CH' ? (s.bend ?? 0) * beat * 8 : 0;
      place[i] = [a.x + (place[a.to][0] - b.x) * 0.6 + ux * d - uy * bend, a.y + (place[a.to][1] - b.y) * 0.6 + uy * d + ux * bend];
    });
    atoms.forEach((a, i) => {
      if (a.to === undefined) return;
      const [x1, y1] = place[a.to], [x2, y2] = place[i], on = (s[a.kind] ?? 0) > 0.3, c = on ? WORDS[a.kind][0] : 'f';
      for (const k of a.kind === 'C=O' ? [-4, 4] : [0]) picture.add('line', { x1: x1 + k, y1, x2: x2 + k, y2, class: `${c} heavy` });
    });
    atoms.forEach((a, i) => {
      const [x, y] = place[i], r = a.r ?? 15;
      // Which way it swings, and how far.
      if (a.way && (s[a.kind] ?? 0) > 0.3) {
        const k = 10 + 8 * s[a.kind], [ux, uy] = a.way, c = WORDS[a.kind][0], side = a.kind === 'C=O' ? 24 : 21, [mx, my] = [(a.x + atoms[a.to].x) / 2 - uy * side, (a.y + atoms[a.to].y) / 2 + ux * side];
        for (const e of a.kind === 'CH' ? [] : [-1, 1]) picture.add('path', { d: `M${mx} ${my}l${ux * k * e} ${uy * k * e}m${-ux * 5 * e - uy * 4} ${-uy * 5 * e + ux * 4}l${ux * 5 * e + uy * 4} ${uy * 5 * e - ux * 4}l${-ux * 5 * e + uy * 4} ${-uy * 5 * e - ux * 4}`, class: `${c} bold`, style: 'fill:none' });
      }
      picture.add('circle', { cx: x, cy: y, r, class: `${a.c ?? 'f'} dot` });
      picture.add('text', { x, y: y + (r < 12 ? 4 : 5), class: 'middle on', style: r < 12 ? 'font-size:11px' : null }, a.text);
    });
    for (const e of [halo, grip, dot]) svg.set(e, { cx: X(light) });
    svg.set(beam, { x1: X(light), x2: X(light) });
    svg.set(dot, { cy: Y(through(light)) });
    if (!stage.calm) { if (strongest()[1] > 0.05) { if (!motion?.on) motion?.go(); } else motion?.rest(); }
  }
  let motion = null;
  motion = stage.motion((s) => { time += s; draw(); }, { go: false, held: false });
  stage.drawn(draw);
  const put = (v) => { light = limit(Math.round(v / 10) * 10, 500, 4000); };
  stage.handle({ at: () => [X(light), 282], way: 'sideways', to: (x) => put(back(x)), axes: [{ label: 'Wavenumber of the light', min: 500, max: 4000, step: 10, get: () => light, set: put, say: (v) => `${Math.round(v)} per centimeter` }] });
  stage.numbers(() => {
    const [bond, much] = strongest(), [c, text] = WORDS[bond];
    return `light: **${light}** per cm | ${much < 0.3 ? 'it passes through' : text ? `[${c}:${text}] swings` : 'the molecule bends'}`;
  });
  stage.choice({ label: 'The molecule', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { if (v !== kind) { kind = v; light = 2300; shape(); } } });
  const set = (k, v) => () => { kind = k; shape(); light = v; stage.update(); }, is = (k, bond, v) => () => !stage.held && kind === k && strongest()[0] === bond && Math.abs(light - v) < 130 && strongest()[1] > 0.6;
  return { checks: { oh: is(0, 'OH', 3300), carbonyl: is(1, 'C=O', 1715), acid: is(2, 'C=O', 1710) }, solve: { oh: set(0, 3300), carbonyl: set(1, 1720), acid: set(2, 1710) } };
});
